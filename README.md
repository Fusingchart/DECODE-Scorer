# FTC Game Tools - ftcgame.org

A comprehensive suite of tools and resources for FIRST Tech Challenge teams competing in DECODE. This web-based platform provides intuitive interfaces for match scoring, strategy planning, and team management.

## 🌐 Website Structure

- **Home Page** (`/`) - Main landing page with tool overview
- **Match Scorer** (`/scorer`) - Complete match scoring system
- **Simulator** (`/simulator`) - Strategy simulator (Coming Soon)
- **Resources** (`/resources`) - Game resources and guides (Coming Soon)
- **About** (`/about`) - About page (Coming Soon)

## Features

### 🎯 Complete Match Scoring System
- **Dual Alliance Tracking**: Score both Red and Blue alliances simultaneously
- **AUTO Period Scoring**: LEAVE, ARTIFACT (Classified/Overflow), PATTERN (Classified Artifact Matches)
- **TELEOP Period Scoring**: All artifact types, pattern matching, and base returns
- **Real-time Score Calculation**: Instant updates as you score actions for both alliances
- **Automatic Winner Detection**: Live match result updates with visual indicators
- **Ranking Points (RP)**: Automatic calculation based on event type thresholds

### 📊 Match Management
- **Match History**: Save and load previous matches with alliance information
- **Alliance Tracking**: Track scores by alliance teams and match number
- **Event Type Support**: Different RP thresholds for various event types
- **Data Export**: Export match data as JSON for analysis
- **Match Comparison**: Side-by-side score comparison during matches

### 🎨 Modern Interface
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Alliance Color Coding**: Red and Blue color schemes for easy identification
- **Intuitive Controls**: Easy-to-use counter buttons and score toggles
- **Visual Feedback**: Animations and notifications for user actions
- **Professional Styling**: Clean, modern design with gradient backgrounds

## Point Values

### AUTO Period
- **LEAVE**: 3 points (robot leaves starting position)
- **Classified Artifacts**: 3 points each
- **Overflow Artifacts**: 1 point each
- **Pattern (Classified Matches)**: 2 points each

### TELEOP Period
- **Classified Artifacts**: 3 points each
- **Overflow Artifacts**: 1 point each
- **Depot Artifacts**: 1 point each
- **Pattern (Classified Matches)**: 2 points each
- **Motif**: 2 points each
- **Base (Partial Return)**: 5 points each
- **Base (Full Return)**: 10 points each
- **Base Bonus (2 Robots)**: 10 points

### Ranking Points Thresholds
- **All Other Events**:
  - Movement RP: 16 points (LEAVE + BASE)
  - Goal RP: 36 artifacts
  - Pattern RP: 18 points
- **Regional Championships**:
  - Movement RP: 21 points
  - Goal RP: TBA
  - Pattern RP: TBA
- **FIRST Championship**:
  - Movement RP: TBA
  - Goal RP: TBA
  - Pattern RP: TBA

## Usage

1. **Open the Application**: Open `index.html` in your web browser
2. **Enter Match Info**: Fill in match number, event type, and both alliance team numbers
3. **Score Actions**: Use the counter buttons and score toggles to track actions for both alliances
4. **Monitor Progress**: Watch real-time score updates, ranking points, and match results
5. **View Match Result**: See live winner detection and final scores
6. **Save Match**: Click "Save Match" to store the results with alliance information
7. **Export Data**: Use "Export Data" to download match history as JSON

## Technical Details

### Files
- `index.html`: Main HTML structure
- `styles.css`: CSS styling and responsive design
- `script.js`: JavaScript functionality and scoring logic

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Local storage support required for match history

### Data Storage
- Match data is stored locally in browser's localStorage
- Data persists between browser sessions
- Export functionality allows backup and sharing

## Development

The application is built with vanilla HTML, CSS, and JavaScript for maximum compatibility and performance. No external dependencies are required.

### Key Classes
- `DecodeScorer`: Main application class handling all scoring logic
- Event listeners for user interactions
- Local storage management for data persistence

### Customization
- Modify `rpThresholds` object to update ranking point thresholds
- Adjust CSS variables for color scheme changes
- Add new scoring categories by extending the `scores` object

## License

This project is open source and available under the MIT License.

## Support

For questions or issues, please refer to the FIRST Tech Challenge documentation or contact your team's technical advisor.
