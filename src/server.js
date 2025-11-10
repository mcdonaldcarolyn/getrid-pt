require('dotenv').config();
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const csv = require('csv-parser');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Middleware
app.use(express.json());
app.use(express.static('src'));

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Load database function
function loadDatabase() {
  return new Promise((resolve, reject) => {
    const results = [];
    fs.createReadStream('public/database.csv')
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results))
      .on('error', (error) => reject(error));
  });
}

// Function to identify item using GPT-4 Vision
async function identifyItem(imageUrl) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",  // Updated model name
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `You are an expert at identifying household items and assessing their condition.
  
                Analyze this image and provide:
1. Item name (be specific, e.g., "IKEA Poang Chair" not just "chair")
2. Category: Choose ONLY ONE from: Furniture, Electronics, Clothing, Appliances, Books, Toys, Other
3. Condition: Excellent, Good, Fair, Poor, or Broken
4. Brief description (one sentence)

Respond ONLY with valid JSON in this exact format:
{
  "item_name": "specific item name",
  "category": "category name",
  "condition": "condition",
  "description": "brief description"
}`
    },
    {
            type: "image_url",
            image_url: {
            url: imageUrl
            }
        }
        ]
        }
    ],
    max_tokens: 500
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('Could not parse AI response');
    }
  } catch (error) {
    console.error('Error identifying item:', error);
    throw error;
  }
}

async function generateRecommendations(itemInfo, localOptions) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are a helpful assistant that recommends the best disposal methods for items. 
  Consider item condition, value, and local options. Always prioritize environmental responsibility.`
          },
          {
            role: "user",
            content: `Item: ${itemInfo.item_name}
  Category: ${itemInfo.category}
  Condition: ${itemInfo.condition}
  Description: ${itemInfo.description}

  Available local options:
${JSON.stringify(localOptions, null, 2)}

Provide ranked recommendations for disposing of this item. Include 3-5 recommendations from these methods:
- Sell (if item has value)
- Donate (if in usable condition)
- Give Away (free to community)
- Recycle (if applicable)
- Dispose (last resort)

For each recommendation:
1. Type (Sell/Donate/Give Away/Recycle/Dispose)
2. Priority (1 is highest priority)
3. Brief reasoning (one sentence)
4. Specific local options from the provided data
5. Any helpful tips

Respond ONLY with valid JSON in this format:
{
  "recommendations": [
    {
      "type": "Donate",
      "priority": 1,
      "reasoning": "brief reason",
      "options": [
        {
          "name": "organization name",
          "location": "address",
          "contact": "contact info",
          "notes": "helpful notes"
        }
      ]
    }
  ]
}`
        }
      ],
      max_tokens: 1500
    });

    const content = response.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return parsed.recommendations;
    } else {
      throw new Error('Could not parse recommendations');
    }
  } catch (error) {
    console.error('Error generating recommendations:', error);
    throw error;
  }
}

// Test route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running',
    openai_configured: !!process.env.OPENAI_API_KEY
  });
});

app.post('/api/upload', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          success: false, 
          error: 'No image file provided' 
        });
      }

      console.log('✓ Image uploaded:', req.file.filename);

    // Read image as base64
    const imagePath = req.file.path;
    const imageBuffer = fs.readFileSync(imagePath);
    const base64Image = imageBuffer.toString('base64');
    const imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;

    // Step 1: Identify item with GPT-4 Vision
    console.log('→ Identifying item...');
    const identification = await identifyItem(imageUrl);
    console.log('✓ Item identified:', identification.item_name);

    // Step 2: Load local database
    console.log('→ Loading local resources...');
    const database = await loadDatabase();

    // Step 3: Filter relevant options by category
    // Use partial matching since CSV has descriptions, not exact categories
    const relevantOptions = database.filter(item => {
      if (!item['Item Category']) return false;
      const itemCategory = item['Item Category'].toLowerCase();
      const searchCategory = identification.category.toLowerCase();

      // Check if the category appears in the item description
      return itemCategory.includes(searchCategory);
    });

    console.log(`✓ Found ${relevantOptions.length} local options for category: ${identification.category}`);
  
      // Step 4: Generate recommendations
      console.log('→ Generating recommendations...');
      const recommendations = await generateRecommendations(
        identification, 
        relevantOptions
      );
  
      // Step 5: Clean up uploaded image (optional - delete after 24 hours)
      setTimeout(() => {
        fs.unlink(imagePath, (err) => {
          if (err) console.error('Error deleting image:', err);
          else console.log('✓ Cleaned up image:', req.file.filename);
        });
      }, 24 * 60 * 60 * 1000); // 24 hours

      res.json({
        success: true,
        identified_item: identification.item_name,
        category: identification.category,
        condition_assessment: identification.condition,
        description: identification.description,
        recommendations: recommendations
      });
    } catch (error) {
        console.error('Error processing upload:', error);
        res.status(500).json({ 
          success: false, 
          error: 'Failed to process image',
          message: error.message 
        });
      }
    });
    

// Start server
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`✓ Environment: ${process.env.NODE_ENV}`);
  console.log(`✓ OpenAI API configured: ${!!process.env.OPENAI_API_KEY}`);
});