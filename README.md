# Frequency Calculator - Web Version

A comprehensive web application for satellite frequency calculations with both Basic Frequency Calculator and advanced CNC Calculator features.

## Features

### Basic Frequency Calculator
- **LO Values Input**: Configure SAT LO, BUC LO, and LNB LO values
- **Frequency Selection**: Choose which frequency is known (Uplink, Downlink, Tx L-band, or Rx L-band)
- **Automatic Calculations**: Calculate all other frequencies based on the known value
- **Real-time Results**: Instant frequency conversions with 3-decimal precision

### CNC Calculator (Advanced)
- **Symbol Rate Calculator**: Calculate symbol rate from bandwidth and roll-off
- **CNC Frequency Calculator**: Complete carrier-to-carrier frequency calculations
- **Editable LO Values**: All LO values can be customized (SAT LO, Hub BUC LO, Hub LNB LO, Remote BUC LO, Remote LNB LO)
- **Simplified Input**: Only C-band UL Center required (C-band DL Center calculated automatically)
- **Complete Results**: Start, center, and stop frequencies for:
  - C-band UL/DL
  - Hub L-band UL/DL
  - Remote L-band UL/DL
  - Modem frequencies

### Additional Features
- **Profile Management**: Save and load CNC profiles with custom LO values
- **Preset System**: Save and load complete calculation scenarios
- **Theme Support**: Light and dark themes
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Data Export/Import**: Backup and restore your settings and presets
- **Keyboard Shortcuts**: Alt+1 for Basic, Alt+2 for CNC Calculator

## Technology Stack

- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **UI Framework**: Material Design Icons
- **Storage**: LocalStorage for profiles and presets
- **Architecture**: Modular JavaScript with ES6 classes
- **Styling**: CSS Grid and Flexbox for responsive layouts

## Quick Start

### Option 1: Direct HTML File
Simply open `index.html` in any modern web browser.

### Option 2: Local Server
For better functionality, run a local HTTP server:

#### Using Python (Recommended):
```bash
cd FreqCalcWeb
python -m http.server 8000
```
Then open http://localhost:8000 in your browser.

#### Using Node.js (if available):
```bash
cd FreqCalcWeb
npx http-server
```

#### Using PHP (if available):
```bash
cd FreqCalcWeb
php -S localhost:8000
```

## Usage

### Basic Frequency Calculator
1. **Set LO Values**: Enter or confirm the SAT LO, BUC LO, and LNB LO values
2. **Select Known Frequency**: Choose which frequency you know using the radio buttons
3. **Enter Frequency**: Type the known frequency value
4. **Calculate**: Click the Calculate button or press Enter
5. **View Results**: All other frequencies are automatically calculated

### CNC Calculator

#### Symbol Rate Calculator:
1. **Enter Roll-off**: Typically 0.2 (20%)
2. **Enter Bandwidth**: In MHz (e.g., 36.0)
3. **View Results**: Symbol rate automatically calculated

#### CNC Frequency Calculator:
1. **Select Profile**: Choose from saved profiles or use default values
2. **Customize LO Values**: Edit any LO values as needed
3. **Enter C-band UL Center**: Only input required
4. **Calculate Results**: Complete frequency calculations including all L-band results

## Formulas Used

### Basic Frequency Calculator:
- **UL** = DL + SAT_LO
- **DL** = UL - SAT_LO
- **TX_L** = UL - BUC_LO
- **RX_L** = LNB_LO - DL

### CNC Calculator:
- **Symbol Rate**: `Symbol Rate = Bandwidth / (1 + Roll-off)`
- **C-band DL Center**: `DL Center = UL Center - SAT LO`
- **Half Bandwidth**: `Half BW = Bandwidth / (2 * (1 + Roll-off))`
- **Start/Stop Frequencies**: `Center ± Half BW`
- **L-band Calculations**: Various LO combinations for Hub and Remote equipment

## Data Storage

The web app uses browser LocalStorage to persist:
- **CNC Profiles**: Custom LO value configurations
- **Presets**: Complete calculation scenarios
- **Preferences**: Theme selection and calculator preference
- **Settings**: User-specific configurations

### Data Export/Import
- **Export**: Download all data as JSON file for backup
- **Import**: Restore data from previously exported JSON file
- **Compatibility**: Data format matches mobile app structure

## Browser Compatibility

- **Chrome**: 60+ (Recommended)
- **Firefox**: 55+
- **Safari**: 12+
- **Edge**: 79+
- **Mobile Browsers**: iOS Safari 12+, Chrome Mobile 60+

## File Structure

```
FreqCalcWeb/
├── index.html              # Main application page
├── styles.css              # Complete styling with theme support
├── frequencyCalculator.js  # Basic frequency calculator logic
├── cncCalculator.js        # CNC calculator with profile/preset management
├── app.js                  # Main application controller and navigation
├── package.json            # Project metadata
└── README.md               # This file
```

## Development

### Adding New Features
1. **Calculator Logic**: Add methods to respective calculator classes
2. **UI Components**: Add HTML elements and CSS styles
3. **Data Management**: Extend LocalStorage usage in relevant classes
4. **Navigation**: Update app.js for new sections

### Theme Customization
Themes are handled through CSS classes:
- `.light-theme`: Default light theme
- `.dark-theme`: Dark theme variant

### Profile Management
CNC profiles are stored as JSON objects in LocalStorage:
```javascript
{
  id: "unique_id",
  name: "Profile Name",
  satLoMHz: 2225.0,
  hubBucLoMHz: 4900.0,
  hubLnbLoMHz: 5150.0,
  remBucLoMHz: 4950.0,
  remLnbLoMHz: 5150.0
}
```

## Deployment

### Static Hosting
The app can be deployed to any static hosting service:
- **GitHub Pages**: Free hosting for public repositories
- **Netlify**: Drag-and-drop deployment
- **Vercel**: Zero-config deployment
- **Firebase Hosting**: Google's hosting solution

### PWA Features
The app includes PWA-ready structure:
- Service Worker registration (commented out)
- Responsive design
- Offline capability potential
- App manifest ready

## Comparison with Mobile App

| Feature | Mobile App | Web App |
|---------|------------|---------|
| Basic Calculator | ✅ | ✅ |
| CNC Calculator | ✅ | ✅ |
| Profile Management | ✅ | ✅ |
| Preset System | ✅ | ✅ |
| Theme Support | ✅ | ✅ |
| Offline Use | ✅ | ✅ |
| Cross-Platform | Android only | Any platform |
| Installation | Play Store | Direct access |
| Updates | Play Store | Automatic |

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - Free to use, modify, and distribute.

## Support

For issues, questions, or feature requests:
- Create an issue in the repository
- Check the browser console for errors
- Verify browser compatibility
- Test with different input values

---

**Note**: This web version maintains feature parity with the mobile app while leveraging web technologies for cross-platform accessibility.
