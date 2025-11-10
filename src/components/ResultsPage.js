import React, { useState } from 'react';
import './ResultsPage.css';

/**
 * ResultsPage Component
 *
 * Purpose: Displays OpenAI analysis results with collapsible disposal recommendations
 *
 * Props:
 * - results (object): API response with item identification and recommendations
 *   - identified_item (string): Name of identified item
 *   - condition_assessment (string): Condition (Excellent, Good, Fair, Poor, Broken)
 *   - recommendations (array): Array of recommendation objects
 * - onNewSearch (function): Callback when user clicks "New Search"
 *
 * Design decisions:
 * - Always shows all 5 recommendation types
 * - Each type is collapsible (click to expand/collapse)
 * - Triangle icon indicates collapsed (▶) or expanded (▼) state
 * - Recommendations with data from API are highlighted
 * - Recommendations without data show "Not recommended" message
 * - Stateful - tracks which sections are expanded
 */

// All possible recommendation types with icons
const RECOMMENDATION_TYPES = [
  { type: 'Sell', icon: '💰', color: '#4caf50' },
  { type: 'Donate', icon: '💝', color: '#e91e63' },
  { type: 'Give Away', icon: '🎁', color: '#ff9800' },
  { type: 'Recycle', icon: '♻️', color: '#2196f3' },
  { type: 'Dispose', icon: '🗑️', color: '#9e9e9e' }
];

const ResultsPage = ({ results, onNewSearch }) => {
  // Track which sections are expanded (all collapsed by default)
  const [expandedSections, setExpandedSections] = useState(new Set());

  // Toggle section expand/collapse
  const toggleSection = (type) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(type)) {
        newSet.delete(type);
      } else {
        newSet.add(type);
      }
      return newSet;
    });
  };

  // Guard clause for missing data
  if (!results) {
    return (
      <div className="results-page">
        <div className="results-container">
          <p>No results to display</p>
        </div>
      </div>
    );
  }

  const { identified_item, condition_assessment, description, category, recommendations = [] } = results;

  // Create a map of recommendations by type for easy lookup
  const recommendationMap = {};
  recommendations.forEach(rec => {
    recommendationMap[rec.type] = rec;
  });

  return (
    <div className="results-page">
      <div className="results-container">
        {/* New Search button */}
        <button className="new-search-btn" onClick={onNewSearch}>
          ← New Search
        </button>

        {/* Results header - Item info */}
        <div className="results-header">
          <h2 className="item-name">{identified_item || 'Unknown Item'}</h2>
          {condition_assessment && (
            <div className="condition-badge">
              Condition: {condition_assessment}
            </div>
          )}
        </div>

        {/* OpenAI Analysis Section */}
        {(description || category) && (
          <div className="analysis-section">
            <h3 className="analysis-title">📋 AI Analysis</h3>
            {description && (
              <p className="analysis-description">{description}</p>
            )}
            {category && (
              <div className="analysis-category">
                <span className="category-label">Category:</span>
                <span className="category-value">{category}</span>
              </div>
            )}
          </div>
        )}

        {/* All recommendation types as collapsible boxes */}
        <div className="recommendations-list">
          {RECOMMENDATION_TYPES.map(({ type, icon, color }) => {
            const recommendation = recommendationMap[type];
            const isExpanded = expandedSections.has(type);
            const hasData = !!recommendation;
            const priority = recommendation?.priority;

            return (
              <CollapsibleRecommendation
                key={type}
                type={type}
                icon={icon}
                color={color}
                recommendation={recommendation}
                isExpanded={isExpanded}
                hasData={hasData}
                priority={priority}
                onToggle={() => toggleSection(type)}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * CollapsibleRecommendation Sub-component
 *
 * Purpose: Displays a collapsible recommendation box
 *
 * Props:
 * - type (string): Recommendation type (Sell, Donate, etc.)
 * - icon (string): Emoji icon
 * - color (string): Header color
 * - recommendation (object): Recommendation data (or null if not recommended)
 * - isExpanded (boolean): Whether section is expanded
 * - hasData (boolean): Whether API returned data for this type
 * - priority (number): Priority from API (lower is higher priority)
 * - onToggle (function): Callback to toggle expand/collapse
 */
const CollapsibleRecommendation = ({
  type,
  icon,
  color,
  recommendation,
  isExpanded,
  hasData,
  priority,
  onToggle
}) => {
  return (
    <div className={`recommendation-box ${hasData ? 'has-data' : 'no-data'}`}>
      {/* Header - always visible, clickable */}
      <div
        className="recommendation-header"
        onClick={onToggle}
        style={{ borderLeftColor: color }}
      >
        {/* Triangle icon */}
        <span className={`triangle-icon ${isExpanded ? 'expanded' : ''}`}>
          ▶
        </span>

        {/* Icon and type */}
        <span className="recommendation-icon">{icon}</span>
        <span className="recommendation-type">{type}</span>

        {/* Priority badge (if recommended) */}
        {hasData && priority && (
          <span className="priority-badge">Priority {priority}</span>
        )}

        {/* Not recommended label */}
        {!hasData && (
          <span className="not-recommended-label">Not recommended</span>
        )}
      </div>

      {/* Collapsible content */}
      {isExpanded && (
        <div className="recommendation-content">
          {hasData ? (
            <>
              {/* Reasoning */}
              {recommendation.reasoning && (
                <p className="recommendation-reasoning">
                  {recommendation.reasoning}
                </p>
              )}

              {/* Local options */}
              {recommendation.options && recommendation.options.length > 0 ? (
                <div className="options-list">
                  {recommendation.options.map((option, index) => (
                    <OptionCard key={index} option={option} />
                  ))}
                </div>
              ) : (
                <p className="no-options">
                  No specific local options available for this method.
                </p>
              )}
            </>
          ) : (
            <p className="not-recommended-message">
              This disposal method was not recommended for your item based on its condition and category.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * OptionCard Sub-component
 *
 * Purpose: Displays a single local organization option
 *
 * Props:
 * - option (object): Single option object with name, location, contact, notes
 */
const OptionCard = ({ option }) => {
  const { name, location, contact, notes } = option;

  return (
    <div className="option-card">
      {/* Organization name */}
      <div className="option-name">{name}</div>

      {/* Location */}
      {location && (
        <div className="option-detail">
          <span className="detail-icon">📍</span>
          {location}
        </div>
      )}

      {/* Contact */}
      {contact && (
        <div className="option-detail">
          <span className="detail-icon">📞</span>
          {isUrl(contact) ? (
            <a
              href={contact}
              className="option-link"
              target="_blank"
              rel="noopener noreferrer"
            >
              {contact}
            </a>
          ) : isPhoneNumber(contact) ? (
            <a href={`tel:${contact}`} className="option-link">
              {contact}
            </a>
          ) : (
            <span>{contact}</span>
          )}
        </div>
      )}

      {/* Notes */}
      {notes && (
        <div className="option-notes">
          <span className="detail-icon">💡</span>
          {notes}
        </div>
      )}
    </div>
  );
};

/**
 * Helper functions
 */

// Check if string is a URL
const isUrl = (string) => {
  if (!string) return false;
  return string.startsWith('http://') || string.startsWith('https://');
};

// Check if string looks like a phone number
const isPhoneNumber = (string) => {
  if (!string) return false;
  return /^[\d\s\-\(\)]+$/.test(string);
};

export default ResultsPage;
