/**
 * Main Application Controller
 * Handles navigation between calculators and overall app functionality
 */
class FrequencyCalculatorApp {
    constructor() {
        this.currentCalculator = 'basic';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupTheme();
        this.setupResponsive();
    }

    setupNavigation() {
        const basicCalcBtn = document.getElementById('basicCalcBtn');
        const cncCalcBtn = document.getElementById('cncCalcBtn');
        const basicCalculator = document.getElementById('basicCalculator');
        const cncCalculator = document.getElementById('cncCalculator');

        // Basic calculator button click
        basicCalcBtn.addEventListener('click', () => {
            this.switchCalculator('basic');
        });

        // CNC calculator button click
        cncCalcBtn.addEventListener('click', () => {
            this.switchCalculator('cnc');
        });

        // Add keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.altKey) {
                if (e.key === '1') {
                    this.switchCalculator('basic');
                } else if (e.key === '2') {
                    this.switchCalculator('cnc');
                }
            }
        });
    }

    switchCalculator(type) {
        const basicCalcBtn = document.getElementById('basicCalcBtn');
        const cncCalcBtn = document.getElementById('cncCalcBtn');
        const basicCalculator = document.getElementById('basicCalculator');
        const cncCalculator = document.getElementById('cncCalculator');

        // Update button states
        if (type === 'basic') {
            basicCalcBtn.classList.add('active');
            cncCalcBtn.classList.remove('active');
            basicCalculator.classList.add('active');
            cncCalculator.classList.remove('active');
        } else {
            cncCalcBtn.classList.add('active');
            basicCalcBtn.classList.remove('active');
            cncCalculator.classList.add('active');
            basicCalculator.classList.remove('active');
        }

        this.currentCalculator = type;
        
        // Save preference
        localStorage.setItem('preferredCalculator', type);
        
        // Add smooth transition
        this.addTransitionEffect();
    }

    addTransitionEffect() {
        const activeSection = document.querySelector('.calculator-section.active');
        activeSection.style.opacity = '0';
        activeSection.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            activeSection.style.opacity = '1';
            activeSection.style.transform = 'translateY(0)';
        }, 100);
    }

    setupTheme() {
        // Check for saved theme preference
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.applyTheme(savedTheme);

        // Add theme toggle button (optional enhancement)
        this.addThemeToggle();
    }

    applyTheme(theme) {
        document.body.className = theme === 'dark' ? 'dark-theme' : 'light-theme';
        localStorage.setItem('theme', theme);
    }

    addThemeToggle() {
        const header = document.querySelector('header');
        const themeToggle = document.createElement('button');
        themeToggle.innerHTML = '<i class="material-icons">brightness_6</i>';
        themeToggle.className = 'theme-toggle';
        themeToggle.title = 'Toggle theme';
        
        themeToggle.addEventListener('click', () => {
            const currentTheme = localStorage.getItem('theme') || 'light';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            this.applyTheme(newTheme);
        });
        
        header.appendChild(themeToggle);
    }

    setupResponsive() {
        // Handle responsive design adjustments
        this.handleResize();
        window.addEventListener('resize', () => this.handleResize());
    }

    handleResize() {
        const width = window.innerWidth;
        const container = document.querySelector('.container');
        
        // Adjust container padding based on screen size
        if (width < 768) {
            container.style.padding = '15px';
        } else if (width < 1024) {
            container.style.padding = '20px';
        } else {
            container.style.padding = '20px';
        }
    }

    // Add data management controls
    addDataManagement() {
        // Export button
        const exportBtn = document.createElement('button');
        exportBtn.id = 'exportBtn';
        exportBtn.className = 'btn-secondary';
        exportBtn.title = 'Export data';
        exportBtn.innerHTML = '<i class="material-icons">download</i> Export';
        exportBtn.addEventListener('click', () => this.exportData());
        
        // Import button
        const importBtn = document.createElement('label');
        importBtn.id = 'importBtn';
        importBtn.className = 'btn-secondary';
        importBtn.title = 'Import data';
        importBtn.innerHTML = '<i class="material-icons">upload</i> Import';
        
        // Hidden file input
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.id = 'importFile';
        fileInput.accept = '.json';
        fileInput.style.display = 'none';
        
        // Connect import button to file input
        importBtn.addEventListener('click', () => fileInput.click());
        
        // Handle file selection
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.importData(file);
            }
        });
        
        const footer = document.querySelector('footer');
        const dataControls = document.createElement('div');
        dataControls.className = 'data-controls';
        
        dataControls.appendChild(exportBtn);
        dataControls.appendChild(importBtn);
        dataControls.appendChild(fileInput);
        footer.appendChild(dataControls);
    }

    // Utility methods
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Auto-remove after 3 seconds
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    exportData() {
        // Export all settings and presets
        const data = {
            basicProfiles: JSON.parse(localStorage.getItem('basicProfiles') || '[]'),
            basicPresets: JSON.parse(localStorage.getItem('basicPresets') || '[]'),
            cncProfiles: JSON.parse(localStorage.getItem('cncProfiles') || '[]'),
            cncPresets: JSON.parse(localStorage.getItem('cncPresets') || '[]'),
            preferences: {
                theme: localStorage.getItem('theme') || 'light',
                calculator: localStorage.getItem('preferredCalculator') || 'basic'
            }
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `frequency-calculator-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    importData(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                
                // Import basic profiles
                if (data.basicProfiles) {
                    localStorage.setItem('basicProfiles', JSON.stringify(data.basicProfiles));
                    if (window.basicProfileManager) {
                        window.basicProfileManager.profiles = data.basicProfiles;
                        window.basicProfileManager.populateProfiles();
                    }
                }
                
                // Import basic presets
                if (data.basicPresets) {
                    localStorage.setItem('basicPresets', JSON.stringify(data.basicPresets));
                    if (window.basicProfileManager) {
                        window.basicProfileManager.presets = data.basicPresets;
                        window.basicProfileManager.populatePresets();
                    }
                }
                
                // Import CNC profiles
                if (data.cncProfiles) {
                    localStorage.setItem('cncProfiles', JSON.stringify(data.cncProfiles));
                    if (window.profileManager) {
                        // Update CNC profile manager data
                        window.profileManager.profiles = data.cncProfiles;
                        window.profileManager.populateCncProfiles();
                    }
                }
                
                // Import CNC presets
                if (data.cncPresets) {
                    localStorage.setItem('cncPresets', JSON.stringify(data.cncPresets));
                    if (window.presetManager) {
                        window.presetManager.presets = data.cncPresets;
                        window.presetManager.populateCncPresets();
                    }
                }
                
                // Import preferences
                if (data.preferences) {
                    if (data.preferences.theme) {
                        this.applyTheme(data.preferences.theme);
                    }
                    if (data.preferences.calculator) {
                        this.switchCalculator(data.preferences.calculator);
                    }
                }
                
                this.showNotification('Data imported successfully!', 'success');
                
                // Refresh the page to reload the data
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
                
            } catch (error) {
                this.showNotification('Error importing data: ' + error.message, 'error');
            }
        };
        reader.readAsText(file);
    }
}

// Add notification styles
const notificationStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    }
    
    .notification.info {
        background: #2196F3;
    }
    
    .notification.success {
        background: #4CAF50;
    }
    
    .notification.error {
        background: #F44336;
    }
    
    .notification.warning {
        background: #FF9800;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .theme-toggle {
        position: absolute;
        top: 20px;
        right: 20px;
        background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .theme-toggle:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: scale(1.1);
    }
    
    .theme-toggle .material-icons {
        color: white;
        font-size: 20px;
    }
    
    .dark-theme {
        background: linear-gradient(135deg, #1a237e 0%, #4a148c 100%);
    }
    
    .dark-theme .calculator-section,
    .dark-theme .calculator-selector {
        background: #2c2c2c;
        color: #ffffff;
    }
    
    .dark-theme .input-field input,
    .dark-theme .input-field select {
        background: #3c3c3c;
        border-color: #555;
        color: #ffffff;
    }
    
    .dark-theme .results-section {
        background: #333333;
    }
    
    .dark-theme .cnc-section {
        background: #333333;
    }
`;

// Add styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = notificationStyles;
document.head.appendChild(styleSheet);

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    const app = new FrequencyCalculatorApp();
    
    // Initialize managers first
    const basicProfileManager = new BasicProfileManager();
    const cncProfileManager = new CncProfileManager();
    const cncPresetManager = new CncPresetManager();
    
    // Make managers globally available
    window.basicProfileManager = basicProfileManager;
    window.cncProfileManager = cncProfileManager;
    window.presetManager = cncPresetManager;
    
    // Load preferred calculator
    const preferredCalculator = localStorage.getItem('preferredCalculator') || 'basic';
    app.switchCalculator(preferredCalculator);
    
    // Add data management controls
    app.addDataManagement();
    
    // Add keyboard shortcuts info
    console.log('Keyboard shortcuts:');
    console.log('Alt + 1: Switch to Basic Calculator');
    console.log('Alt + 2: Switch to CNC Calculator');
    
    // Make app globally available for debugging
    window.frequencyApp = app;
});

// Service Worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // In a real deployment, you would create a service-worker.js file
        // navigator.serviceWorker.register('/service-worker.js');
    });
}
