/**
 * CNC Calculator
 * Implements Symbol Rate and CNC Frequency calculations
 */
class CncCalculator {
    constructor(satLoMHz, hubBucLoMHz, hubLnbLoMHz, remBucLoMHz, remLnbLoMHz) {
        this.satLoMHz = satLoMHz;
        this.hubBucLoMHz = hubBucLoMHz;
        this.hubLnbLoMHz = hubLnbLoMHz;
        this.remBucLoMHz = remBucLoMHz;
        this.remLnbLoMHz = remLnbLoMHz;
    }

    /**
     * Calculate symbol rate from bandwidth and roll-off
     * Formula: Symbol Rate = Bandwidth / (1 + Roll-off)
     */
    calculateSymbolRate(bandwidth, rollOff) {
        return bandwidth / (1 + rollOff);
    }

    /**
     * Calculate complete CNC frequency results
     */
    calculate(rollOff, bandwidth, cUlCenter, cDlCenter) {
        const halfBw = bandwidth / (2 * (1 + rollOff));

        // C-band calculations
        const cUlStart = cUlCenter - halfBw;
        const cUlStop = cUlCenter + halfBw;
        const cDlStart = cDlCenter - halfBw;
        const cDlStop = cDlCenter + halfBw;

        // Hub L-band UL calculations
        const hubLulCenter = cUlCenter - this.hubBucLoMHz;
        const hubLulStart = hubLulCenter - halfBw;
        const hubLulStop = hubLulCenter + halfBw;

        // Hub L-band DL calculations
        const hubLdlCenter = this.hubLnbLoMHz - cDlCenter;
        const hubLdlStart = hubLdlCenter - halfBw;
        const hubLdlStop = hubLdlCenter + halfBw;

        // Remote L-band UL calculations
        const remLulCenter = cUlCenter - this.remBucLoMHz;
        const remLulStart = remLulCenter - halfBw;
        const remLulStop = remLulCenter + halfBw;

        // Remote L-band DL calculations
        const remLdlCenter = this.remLnbLoMHz - cDlCenter;
        const remLdlStart = remLdlCenter - halfBw;
        const remLdlStop = remLdlCenter + halfBw;

        // Modem calculations
        const hubModFreq = hubLulCenter;
        const hubDemodFreq = hubLdlCenter;
        const remModFreq = remLulCenter;
        const remDemodFreq = remLdlCenter;

        return {
            symbolRate: this.calculateSymbolRate(bandwidth, rollOff),
            
            // C-band results
            cUlStart: cUlStart,
            cUlCenter: cUlCenter,
            cUlStop: cUlStop,
            cDlStart: cDlStart,
            cDlCenter: cDlCenter,
            cDlStop: cDlStop,
            
            // Hub L-band results
            hubLulStart: hubLulStart,
            hubLulCenter: hubLulCenter,
            hubLulStop: hubLulStop,
            hubLdlStart: hubLdlStart,
            hubLdlCenter: hubLdlCenter,
            hubLdlStop: hubLdlStop,
            
            // Remote L-band results
            remLulStart: remLulStart,
            remLulCenter: remLulCenter,
            remLulStop: remLulStop,
            remLdlStart: remLdlStart,
            remLdlCenter: remLdlCenter,
            remLdlStop: remLdlStop,
            
            // Modem results
            hubModFreq: hubModFreq,
            hubDemodFreq: hubDemodFreq,
            remModFreq: remModFreq,
            remDemodFreq: remDemodFreq
        };
    }

    /**
     * Format frequency values to 3 decimal places
     */
    static formatFrequency(value) {
        return value.toFixed(3);
    }

    /**
     * Format symbol rate to 3 decimal places
     */
    static formatSymbolRate(value) {
        return value.toFixed(3);
    }

    /**
     * Parse a string value to a number with validation
     */
    static parseFrequency(value) {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? null : parsed;
    }
}

// CNC Profile Management
class CncProfileManager {
    constructor() {
        this.profiles = this.loadProfiles();
        
        // Check if default profile was deleted
        const defaultDeleted = localStorage.getItem('cncDefaultProfileDeleted');
        if (defaultDeleted === 'true') {
            this.defaultProfile = null;
        } else {
            this.defaultProfile = {
                id: 'default',
                name: 'Default Profile',
                satLoMHz: 2225.0,
                hubBucLoMHz: 4900.0,
                hubLnbLoMHz: 5150.0,
                remBucLoMHz: 4950.0,
                remLnbLoMHz: 5150.0
            };
        }
    }

    loadProfiles() {
        const stored = localStorage.getItem('cncProfiles');
        return stored ? JSON.parse(stored) : [];
    }

    saveProfiles() {
        localStorage.setItem('cncProfiles', JSON.stringify(this.profiles));
    }

    getProfile(id) {
        if (id === 'default') return this.defaultProfile;
        return this.profiles.find(p => p.id === id);
    }

    getAllProfiles() {
        return this.defaultProfile ? [this.defaultProfile, ...this.profiles] : this.profiles;
    }

    addProfile(profile) {
        profile.id = 'profile_' + Date.now();
        this.profiles.push(profile);
        this.saveProfiles();
        return profile;
    }

    updateProfile(profile) {
        const index = this.profiles.findIndex(p => p.id === profile.id);
        if (index !== -1) {
            this.profiles[index] = profile;
            this.saveProfiles();
            return true;
        }
        return false;
    }

    deleteProfile(id) {
        if (id === 'default') {
            // Remove default profile and save flag to persist across refreshes
            this.defaultProfile = null;
            localStorage.setItem('cncDefaultProfileDeleted', 'true');
            this.populateCncProfiles();
            return true;
        }
        const index = this.profiles.findIndex(p => p.id === id);
        if (index !== -1) {
            this.profiles.splice(index, 1);
            this.saveProfiles();
            this.populateCncProfiles();
            return true;
        }
        return false;
    }

    populateCncProfiles() {
        const select = document.getElementById('cncProfileSelect');
        if (!select) return;
        
        select.innerHTML = '<option value="">Select Profile</option>';
        const allProfiles = this.getAllProfiles();
        allProfiles.forEach(profile => {
            const option = document.createElement('option');
            option.value = profile.id;
            option.textContent = `${profile.name} (SAT: ${profile.satLoMHz}, Hub BUC: ${profile.hubBucLoMHz}, Hub LNB: ${profile.hubLnbLoMHz}, Rem BUC: ${profile.remBucLoMHz}, Rem LNB: ${profile.remLnbLoMHz})`;
            select.appendChild(option);
        });
    }
}

// CNC Preset Management
class CncPresetManager {
    constructor() {
        this.presets = this.loadPresets();
    }

    loadPresets() {
        const stored = localStorage.getItem('cncPresets');
        return stored ? JSON.parse(stored) : [];
    }

    savePresets() {
        localStorage.setItem('cncPresets', JSON.stringify(this.presets));
    }

    getAllPresets() {
        return this.presets;
    }

    addPreset(preset) {
        preset.id = 'preset_' + Date.now();
        this.presets.push(preset);
        this.savePresets();
        return preset;
    }

    deletePreset(id) {
        const index = this.presets.findIndex(p => p.id === id);
        if (index !== -1) {
            this.presets.splice(index, 1);
            this.savePresets();
            return true;
        }
        return false;
    }

    populateCncPresets() {
        const select = document.getElementById('cncPresetSelect');
        if (!select) return;
        
        select.innerHTML = '<option value="">Select Preset</option>';
        this.presets.forEach(preset => {
            const option = document.createElement('option');
            option.value = preset.id;
            option.textContent = `${preset.name} (R=${preset.rollOff}, BW=${preset.bandwidth}, UL=${preset.cUlCenter}, SAT_LO=${preset.satLo})`;
            select.appendChild(option);
        });
    }
}

// Initialize CNC Calculator
document.addEventListener('DOMContentLoaded', function() {
    const profileManager = new CncProfileManager();
    const presetManager = new CncPresetManager();

    // Input elements
    const rollOffInput = document.getElementById('rollOff');
    const bandwidthInput = document.getElementById('bandwidth');
    const symbolRateResult = document.getElementById('symbolRateResult');

    const cncSatLoInput = document.getElementById('cncSatLo');
    const hubBucLoInput = document.getElementById('hubBucLo');
    const hubLnbLoInput = document.getElementById('hubLnbLo');
    const remBucLoInput = document.getElementById('remBucLo');
    const remLnbLoInput = document.getElementById('remLnbLo');
    const cUlCenterInput = document.getElementById('cUlCenter');

    // Buttons
    const cncCalculateBtn = document.getElementById('cncCalculateBtn');
    const cncClearBtn = document.getElementById('cncClearBtn');

    // CNC Profile and Preset Management elements
    const addCncProfileBtn = document.getElementById('addCncProfileBtn');
    const loadCncProfileBtn = document.getElementById('loadCncProfileBtn');
    const cncProfileSelect = document.getElementById('cncProfileSelect');
    const saveCncPresetBtn = document.getElementById('saveCncPresetBtn');
    const loadCncPresetBtn = document.getElementById('loadCncPresetBtn');
    const cncPresetSelect = document.getElementById('cncPresetSelect');

    // Result elements (all the result inputs)
    const resultInputs = [
        'cUlStart', 'cUlCenterResult', 'cUlStop',
        'cDlStart', 'cDlCenterResult', 'cDlStop',
        'hubLulStart', 'hubLulCenter', 'hubLulStop',
        'hubLdlStart', 'hubLdlCenter', 'hubLdlStop',
        'remLulStart', 'remLulCenter', 'remLulStop',
        'remLdlStart', 'remLdlCenter', 'remLdlStop',
        'hubModFreq', 'hubDemodFreq', 'remModFreq', 'remDemodFreq'
    ];

    // Populate profile dropdown
    function populateProfiles() {
        profileSelect.innerHTML = '<option value="">Select Profile</option>';
        const profiles = profileManager.getAllProfiles();
        profiles.forEach(profile => {
            const option = document.createElement('option');
            option.value = profile.id;
            option.textContent = profile.name;
            profileSelect.appendChild(option);
        });
    }

    // Load profile data
    function loadProfile(profileId) {
        const profile = profileManager.getProfile(profileId);
        if (profile) {
            cncSatLoInput.value = CncCalculator.formatFrequency(profile.satLoMHz);
            hubBucLoInput.value = CncCalculator.formatFrequency(profile.hubBucLoMHz);
            hubLnbLoInput.value = CncCalculator.formatFrequency(profile.hubLnbLoMHz);
            remBucLoInput.value = CncCalculator.formatFrequency(profile.remBucLoMHz);
            remLnbLoInput.value = CncCalculator.formatFrequency(profile.remLnbLoMHz);
        }
    }

    // Calculate symbol rate
    function calculateSymbolRate() {
        const bandwidth = CncCalculator.parseFrequency(bandwidthInput.value);
        const rollOff = CncCalculator.parseFrequency(rollOffInput.value);
        
        if (bandwidth === null || rollOff === null) {
            symbolRateResult.value = '';
            return;
        }

        const calculator = new CncCalculator(0, 0, 0, 0, 0); // LO values not needed for symbol rate
        const symbolRate = calculator.calculateSymbolRate(bandwidth, rollOff);
        symbolRateResult.value = CncCalculator.formatSymbolRate(symbolRate);
    }

    // Calculate CNC frequencies
    function calculateCncFrequencies() {
        const rollOff = CncCalculator.parseFrequency(rollOffInput.value);
        const bandwidth = CncCalculator.parseFrequency(bandwidthInput.value);
        const cUlCenter = CncCalculator.parseFrequency(cUlCenterInput.value);
        
        const satLo = CncCalculator.parseFrequency(cncSatLoInput.value);
        const hubBucLo = CncCalculator.parseFrequency(hubBucLoInput.value);
        const hubLnbLo = CncCalculator.parseFrequency(hubLnbLoInput.value);
        const remBucLo = CncCalculator.parseFrequency(remBucLoInput.value);
        const remLnbLo = CncCalculator.parseFrequency(remLnbLoInput.value);
        
        if (rollOff === null || bandwidth === null || cUlCenter === null ||
            satLo === null || hubBucLo === null || hubLnbLo === null || 
            remBucLo === null || remLnbLo === null) {
            alert('Please enter valid values for all fields');
            return;
        }

        const calculator = new CncCalculator(satLo, hubBucLo, hubLnbLo, remBucLo, remLnbLo);
        
        // Calculate C-band DL Center automatically
        const cDlCenter = cUlCenter - satLo;
        
        const results = calculator.calculate(rollOff, bandwidth, cUlCenter, cDlCenter);
        
        // Display all results
        document.getElementById('cUlStart').value = CncCalculator.formatFrequency(results.cUlStart);
        document.getElementById('cUlCenterResult').value = CncCalculator.formatFrequency(results.cUlCenter);
        document.getElementById('cUlStop').value = CncCalculator.formatFrequency(results.cUlStop);
        document.getElementById('cDlStart').value = CncCalculator.formatFrequency(results.cDlStart);
        document.getElementById('cDlCenterResult').value = CncCalculator.formatFrequency(results.cDlCenter);
        document.getElementById('cDlStop').value = CncCalculator.formatFrequency(results.cDlStop);
        
        document.getElementById('hubLulStart').value = CncCalculator.formatFrequency(results.hubLulStart);
        document.getElementById('hubLulCenter').value = CncCalculator.formatFrequency(results.hubLulCenter);
        document.getElementById('hubLulStop').value = CncCalculator.formatFrequency(results.hubLulStop);
        document.getElementById('hubLdlStart').value = CncCalculator.formatFrequency(results.hubLdlStart);
        document.getElementById('hubLdlCenter').value = CncCalculator.formatFrequency(results.hubLdlCenter);
        document.getElementById('hubLdlStop').value = CncCalculator.formatFrequency(results.hubLdlStop);
        
        document.getElementById('remLulStart').value = CncCalculator.formatFrequency(results.remLulStart);
        document.getElementById('remLulCenter').value = CncCalculator.formatFrequency(results.remLulCenter);
        document.getElementById('remLulStop').value = CncCalculator.formatFrequency(results.remLulStop);
        document.getElementById('remLdlStart').value = CncCalculator.formatFrequency(results.remLdlStart);
        document.getElementById('remLdlCenter').value = CncCalculator.formatFrequency(results.remLdlCenter);
        document.getElementById('remLdlStop').value = CncCalculator.formatFrequency(results.remLdlStop);
        
        document.getElementById('hubModFreq').value = CncCalculator.formatFrequency(results.hubModFreq);
        document.getElementById('hubDemodFreq').value = CncCalculator.formatFrequency(results.hubDemodFreq);
        document.getElementById('remModFreq').value = CncCalculator.formatFrequency(results.remModFreq);
        document.getElementById('remDemodFreq').value = CncCalculator.formatFrequency(results.remDemodFreq);
    }

    // Clear all CNC fields
    function clearCncFields() {
        rollOffInput.value = '0.2';
        bandwidthInput.value = '36';
        symbolRateResult.value = '';
        
        cUlCenterInput.value = '';
        profileSelect.value = '';
        
        // Clear LO values
        cncSatLoInput.value = '';
        hubBucLoInput.value = '';
        hubLnbLoInput.value = '';
        remBucLoInput.value = '';
        remLnbLoInput.value = '';
        
        // Clear all result fields
        resultInputs.forEach(id => {
            document.getElementById(id).value = '';
        });
    }

    // Event listeners
    profileSelect.addEventListener('change', function() {
        if (this.value) {
            loadProfile(this.value);
        }
    });

    // Auto-calculate symbol rate when inputs change
    bandwidthInput.addEventListener('input', calculateSymbolRate);
    rollOffInput.addEventListener('input', calculateSymbolRate);

    cncCalculateBtn.addEventListener('click', calculateCncFrequencies);
    cncClearBtn.addEventListener('click', clearCncFields);

    // Add enter key support
    [rollOffInput, bandwidthInput, cUlCenterInput].forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculateCncFrequencies();
            }
        });
    });

    // CNC Profile Management Functions
    function populateCncProfiles() {
        cncProfileSelect.innerHTML = '<option value="">Select Profile</option>';
        const profiles = profileManager.getAllProfiles();
        profiles.forEach(profile => {
            const option = document.createElement('option');
            option.value = profile.id;
            option.textContent = `${profile.name} (SAT: ${profile.satLoMHz}, Hub BUC: ${profile.hubBucLoMHz}, Hub LNB: ${profile.hubLnbLoMHz}, Rem BUC: ${profile.remBucLoMHz}, Rem LNB: ${profile.remLnbLoMHz})`;
            cncProfileSelect.appendChild(option);
        });
    }

    function loadCncProfile() {
        const profileId = cncProfileSelect.value;
        if (!profileId) {
            alert('Please select a profile to load');
            return;
        }

        const profile = profileManager.getProfile(profileId);
        if (profile) {
            cncSatLoInput.value = CncCalculator.formatFrequency(profile.satLoMHz);
            hubBucLoInput.value = CncCalculator.formatFrequency(profile.hubBucLoMHz);
            hubLnbLoInput.value = CncCalculator.formatFrequency(profile.hubLnbLoMHz);
            remBucLoInput.value = CncCalculator.formatFrequency(profile.remBucLoMHz);
            remLnbLoInput.value = CncCalculator.formatFrequency(profile.remLnbLoMHz);
        }
    }

    function showAddCncProfileDialog() {
        const satLo = CncCalculator.parseFrequency(cncSatLoInput.value);
        const hubBucLo = CncCalculator.parseFrequency(hubBucLoInput.value);
        const hubLnbLo = CncCalculator.parseFrequency(hubLnbLoInput.value);
        const remBucLo = CncCalculator.parseFrequency(remBucLoInput.value);
        const remLnbLo = CncCalculator.parseFrequency(remLnbLoInput.value);

        if (satLo === null || hubBucLo === null || hubLnbLo === null || remBucLo === null || remLnbLo === null) {
            alert('Please enter valid LO values before creating a profile');
            return;
        }

        const name = prompt('Enter CNC profile name:');
        if (!name || name.trim() === '') {
            return;
        }

        profileManager.addProfile({
            name: name.trim(),
            satLoMHz: satLo,
            hubBucLoMHz: hubBucLo,
            hubLnbLoMHz: hubLnbLo,
            remBucLoMHz: remBucLo,
            remLnbLoMHz: remLnbLo
        });
        
        populateCncProfiles();
        alert('CNC profile added successfully!');
    }

    function showEditCncProfileDialog() {
        const profileId = cncProfileSelect.value;
        
        if (!profileId) {
            alert('Please select a profile to edit');
            return;
        }

        const profile = profileManager.getProfile(profileId);
        if (!profile) return;

        // Create modal dialog with all fields
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        modal.innerHTML = `
            <div style="background: white; padding: 20px; border-radius: 8px; min-width: 400px;">
                <h3 style="margin-top: 0;">Edit CNC Profile</h3>
                <div style="margin-bottom: 10px;">
                    <label>Profile Name:</label>
                    <input type="text" id="editCncProfileName" value="${profile.name}" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>SAT LO (MHz):</label>
                    <input type="number" id="editCncSatLo" value="${profile.satLoMHz}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Hub BUC LO (MHz):</label>
                    <input type="number" id="editCncHubBucLo" value="${profile.hubBucLoMHz}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Hub LNB LO (MHz):</label>
                    <input type="number" id="editCncHubLnbLo" value="${profile.hubLnbLoMHz}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Remote BUC LO (MHz):</label>
                    <input type="number" id="editCncRemBucLo" value="${profile.remBucLoMHz}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Remote LNB LO (MHz):</label>
                    <input type="number" id="editCncRemLnbLo" value="${profile.remLnbLoMHz}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="text-align: right; margin-top: 15px;">
                    <button id="cancelEditCncProfile" style="margin-right: 10px; padding: 8px 16px;">Cancel</button>
                    <button id="saveEditCncProfile" style="padding: 8px 16px; background: #007bff; color: white; border: none;">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle save
        document.getElementById('saveEditCncProfile').addEventListener('click', () => {
            const newName = document.getElementById('editCncProfileName').value.trim();
            const newSatLo = document.getElementById('editCncSatLo').value;
            const newHubBucLo = document.getElementById('editCncHubBucLo').value;
            const newHubLnbLo = document.getElementById('editCncHubLnbLo').value;
            const newRemBucLo = document.getElementById('editCncRemBucLo').value;
            const newRemLnbLo = document.getElementById('editCncRemLnbLo').value;

            if (!newName) {
                alert('Profile name is required');
                return;
            }

            if (!newSatLo || !newHubBucLo || !newHubLnbLo || !newRemBucLo || !newRemLnbLo) {
                alert('All LO values are required');
                return;
            }

            const updatedProfile = {
                id: profile.id,
                name: newName,
                satLoMHz: parseFloat(newSatLo),
                hubBucLoMHz: parseFloat(newHubBucLo),
                hubLnbLoMHz: parseFloat(newHubLnbLo),
                remBucLoMHz: parseFloat(newRemBucLo),
                remLnbLoMHz: parseFloat(newRemLnbLo)
            };

            profileManager.updateProfile(updatedProfile);
            profileManager.populateCncProfiles();
            alert('CNC profile updated successfully!');
            document.body.removeChild(modal);
        });

        // Handle cancel
        document.getElementById('cancelEditCncProfile').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    function deleteCncProfileDialog() {
        const profileId = cncProfileSelect.value;
        
        if (!profileId) {
            alert('Please select a profile to delete');
            return;
        }

        const profile = profileManager.getProfile(profileId);
        if (!profile) return;

        if (confirm(`Are you sure you want to delete CNC profile "${profile.name}"?`)) {
            profileManager.deleteProfile(profileId);
            profileManager.populateCncProfiles();
            alert('CNC profile deleted successfully!');
        }
    }

    // CNC Preset Management Functions
    function populateCncPresets() {
        cncPresetSelect.innerHTML = '<option value="">Select Preset</option>';
        const presets = presetManager.getAllPresets();
        presets.forEach(preset => {
            const option = document.createElement('option');
            option.value = preset.id;
            option.textContent = `${preset.name} (R=${preset.rollOff}, BW=${preset.bandwidth}, UL=${preset.cUlCenter}, SAT_LO=${preset.satLo})`;
            cncPresetSelect.appendChild(option);
        });
    }

    function loadCncPreset() {
        const presetId = cncPresetSelect.value;
        if (!presetId) {
            alert('Please select a preset to load');
            return;
        }

        const preset = presetManager.getAllPresets().find(p => p.id === presetId);
        if (preset) {
            // Load Symbol Rate data
            rollOffInput.value = preset.rollOff;
            bandwidthInput.value = preset.bandwidth;
            
            // Calculate and display symbol rate
            const calculator = new CncCalculator(0, 0, 0, 0, 0);
            const symbolRate = calculator.calculateSymbolRate(preset.bandwidth, preset.rollOff);
            symbolRateResult.value = CncCalculator.formatSymbolRate(symbolRate);
            
            // Load CNC Frequency data
            cUlCenterInput.value = preset.cUlCenter;
            
            // Load LO values from preset
            cncSatLoInput.value = CncCalculator.formatFrequency(preset.satLo);
            hubBucLoInput.value = CncCalculator.formatFrequency(preset.hubBucLo);
            hubLnbLoInput.value = CncCalculator.formatFrequency(preset.hubLnbLo);
            remBucLoInput.value = CncCalculator.formatFrequency(preset.remBucLo);
            remLnbLoInput.value = CncCalculator.formatFrequency(preset.remLnbLo);
            
            // Calculate and display results
            const cncCalculator = new CncCalculator(
                preset.satLo,
                preset.hubBucLo,
                preset.hubLnbLo,
                preset.remBucLo,
                preset.remLnbLo
            );
            
            const cDlCenter = preset.cUlCenter - preset.satLo;
            const results = cncCalculator.calculate(preset.rollOff, preset.bandwidth, preset.cUlCenter, cDlCenter);
            
            // Display all results
            document.getElementById('cUlStart').value = CncCalculator.formatFrequency(results.cUlStart);
            document.getElementById('cUlCenterResult').value = CncCalculator.formatFrequency(results.cUlCenter);
            document.getElementById('cUlStop').value = CncCalculator.formatFrequency(results.cUlStop);
            document.getElementById('cDlStart').value = CncCalculator.formatFrequency(results.cDlStart);
            document.getElementById('cDlCenterResult').value = CncCalculator.formatFrequency(results.cDlCenter);
            document.getElementById('cDlStop').value = CncCalculator.formatFrequency(results.cDlStop);
            
            document.getElementById('hubLulStart').value = CncCalculator.formatFrequency(results.hubLulStart);
            document.getElementById('hubLulCenter').value = CncCalculator.formatFrequency(results.hubLulCenter);
            document.getElementById('hubLulStop').value = CncCalculator.formatFrequency(results.hubLulStop);
            document.getElementById('hubLdlStart').value = CncCalculator.formatFrequency(results.hubLdlStart);
            document.getElementById('hubLdlCenter').value = CncCalculator.formatFrequency(results.hubLdlCenter);
            document.getElementById('hubLdlStop').value = CncCalculator.formatFrequency(results.hubLdlStop);
            
            document.getElementById('remLulStart').value = CncCalculator.formatFrequency(results.remLulStart);
            document.getElementById('remLulCenter').value = CncCalculator.formatFrequency(results.remLulCenter);
            document.getElementById('remLulStop').value = CncCalculator.formatFrequency(results.remLulStop);
            document.getElementById('remLdlStart').value = CncCalculator.formatFrequency(results.remLdlStart);
            document.getElementById('remLdlCenter').value = CncCalculator.formatFrequency(results.remLdlCenter);
            document.getElementById('remLdlStop').value = CncCalculator.formatFrequency(results.remLdlStop);
            
            document.getElementById('hubModFreq').value = CncCalculator.formatFrequency(results.hubModFreq);
            document.getElementById('hubDemodFreq').value = CncCalculator.formatFrequency(results.hubDemodFreq);
            document.getElementById('remModFreq').value = CncCalculator.formatFrequency(results.remModFreq);
            document.getElementById('remDemodFreq').value = CncCalculator.formatFrequency(results.remDemodFreq);
        }
    }

    function showSaveCncPresetDialog() {
        // Check if we have results to save
        const cUlCenter = CncCalculator.parseFrequency(cUlCenterInput.value);
        const rollOff = CncCalculator.parseFrequency(rollOffInput.value);
        const bandwidth = CncCalculator.parseFrequency(bandwidthInput.value);
        
        if (!cUlCenter || !rollOff || !bandwidth) {
            alert('Please perform a calculation before saving a preset');
            return;
        }

        const name = prompt('Enter CNC preset name:');
        if (!name || name.trim() === '') {
            return;
        }

        // Get LO values
        const satLo = CncCalculator.parseFrequency(cncSatLoInput.value);
        const hubBucLo = CncCalculator.parseFrequency(hubBucLoInput.value);
        const hubLnbLo = CncCalculator.parseFrequency(hubLnbLoInput.value);
        const remBucLo = CncCalculator.parseFrequency(remBucLoInput.value);
        const remLnbLo = CncCalculator.parseFrequency(remLnbLoInput.value);

        if (satLo === null || hubBucLo === null || hubLnbLo === null || remBucLo === null || remLnbLo === null) {
            alert('Please enter valid LO values');
            return;
        }

        presetManager.addPreset({
            name: name.trim(),
            rollOff: rollOff,
            bandwidth: bandwidth,
            cUlCenter: cUlCenter,
            satLo: satLo,
            hubBucLo: hubBucLo,
            hubLnbLo: hubLnbLo,
            remBucLo: remBucLo,
            remLnbLo: remLnbLo,
            profileId: 'custom'
        });
        
        populateCncPresets();
        alert('CNC preset saved successfully!');
    }

    function showEditCncPresetDialog() {
        const presetId = cncPresetSelect.value;
        
        if (!presetId) {
            alert('Please select a preset to edit');
            return;
        }

        const preset = presetManager.getAllPresets().find(p => p.id === presetId);
        if (!preset) return;

        // Create modal dialog with all fields
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        modal.innerHTML = `
            <div style="background: white; padding: 20px; border-radius: 8px; min-width: 450px; max-height: 80vh; overflow-y: auto;">
                <h3 style="margin-top: 0;">Edit CNC Preset</h3>
                <div style="margin-bottom: 10px;">
                    <label>Preset Name:</label>
                    <input type="text" id="editCncPresetName" value="${preset.name}" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Roll-off:</label>
                    <input type="number" id="editCncRollOff" value="${preset.rollOff}" step="0.01" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Bandwidth (MHz):</label>
                    <input type="number" id="editCncBandwidth" value="${preset.bandwidth}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>C-band UL Center (MHz):</label>
                    <input type="number" id="editCncCUlCenter" value="${preset.cUlCenter}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>SAT LO (MHz):</label>
                    <input type="number" id="editCncSatLo" value="${preset.satLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Hub BUC LO (MHz):</label>
                    <input type="number" id="editCncHubBucLo" value="${preset.hubBucLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Hub LNB LO (MHz):</label>
                    <input type="number" id="editCncHubLnbLo" value="${preset.hubLnbLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Remote BUC LO (MHz):</label>
                    <input type="number" id="editCncRemBucLo" value="${preset.remBucLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Remote LNB LO (MHz):</label>
                    <input type="number" id="editCncRemLnbLo" value="${preset.remLnbLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="text-align: right; margin-top: 15px;">
                    <button id="cancelEditCncPreset" style="margin-right: 10px; padding: 8px 16px;">Cancel</button>
                    <button id="saveEditCncPreset" style="padding: 8px 16px; background: #007bff; color: white; border: none;">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle save
        document.getElementById('saveEditCncPreset').addEventListener('click', () => {
            const newName = document.getElementById('editCncPresetName').value.trim();
            const newRollOff = document.getElementById('editCncRollOff').value;
            const newBandwidth = document.getElementById('editCncBandwidth').value;
            const newCUlCenter = document.getElementById('editCncCUlCenter').value;
            const newSatLo = document.getElementById('editCncSatLo').value;
            const newHubBucLo = document.getElementById('editCncHubBucLo').value;
            const newHubLnbLo = document.getElementById('editCncHubLnbLo').value;
            const newRemBucLo = document.getElementById('editCncRemBucLo').value;
            const newRemLnbLo = document.getElementById('editCncRemLnbLo').value;

            if (!newName) {
                alert('Preset name is required');
                return;
            }

            if (!newRollOff || !newBandwidth || !newCUlCenter || !newSatLo || !newHubBucLo || !newHubLnbLo || !newRemBucLo || !newRemLnbLo) {
                alert('All fields are required');
                return;
            }

            const updatedPreset = {
                id: preset.id,
                name: newName,
                rollOff: parseFloat(newRollOff),
                bandwidth: parseFloat(newBandwidth),
                cUlCenter: parseFloat(newCUlCenter),
                satLo: parseFloat(newSatLo),
                hubBucLo: parseFloat(newHubBucLo),
                hubLnbLo: parseFloat(newHubLnbLo),
                remBucLo: parseFloat(newRemBucLo),
                remLnbLo: parseFloat(newRemLnbLo),
                profileId: preset.profileId
            };

            // Update the preset in the preset manager
            const presets = presetManager.getAllPresets();
            const index = presets.findIndex(p => p.id === presetId);
            if (index !== -1) {
                presets[index] = updatedPreset;
                localStorage.setItem('cncPresets', JSON.stringify(presets));
                populateCncPresets();
                alert('CNC preset updated successfully!');
                document.body.removeChild(modal);
            }
        });

        // Handle cancel
        document.getElementById('cancelEditCncPreset').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    function deleteCncPresetDialog() {
        const presetId = cncPresetSelect.value;
        
        if (!presetId) {
            alert('Please select a preset to delete');
            return;
        }

        const preset = presetManager.getAllPresets().find(p => p.id === presetId);
        if (!preset) return;

        if (confirm(`Are you sure you want to delete CNC preset "${preset.name}"?`)) {
            presetManager.deletePreset(presetId);
            presetManager.populateCncPresets();
            alert('CNC preset deleted successfully!');
        }
    }

    // CNC Profile and Preset Event Listeners
    addCncProfileBtn.addEventListener('click', showAddCncProfileDialog);
    loadCncProfileBtn.addEventListener('click', loadCncProfile);
    document.getElementById('editCncProfileBtn').addEventListener('click', showEditCncProfileDialog);
    document.getElementById('deleteCncProfileBtn').addEventListener('click', deleteCncProfileDialog);
    saveCncPresetBtn.addEventListener('click', showSaveCncPresetDialog);
    loadCncPresetBtn.addEventListener('click', loadCncPreset);
    document.getElementById('editCncPresetBtn').addEventListener('click', showEditCncPresetDialog);
    document.getElementById('deleteCncPresetBtn').addEventListener('click', deleteCncPresetDialog);

    // Initialize
    populateProfiles();
    profileManager.populateCncProfiles();
    presetManager.populateCncPresets();
    calculateSymbolRate();
});
