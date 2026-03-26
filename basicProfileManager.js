/**
 * Profile and Preset Management for Basic Calculator
 */
class BasicProfileManager {
    constructor() {
        this.profiles = this.loadProfiles();
        this.presets = this.loadPresets();
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.populateProfiles();
        this.populatePresets();
    }

    setupEventListeners() {
        // Profile management - prevent duplicate event listeners
        const addProfileBtn = document.getElementById('addProfileBtn');
        if (addProfileBtn && !addProfileBtn.hasAttribute('data-listener-added')) {
            addProfileBtn.addEventListener('click', () => this.showAddProfileDialog());
            addProfileBtn.setAttribute('data-listener-added', 'true');
        }
        
        const loadProfileBtn = document.getElementById('loadProfileBtn');
        if (loadProfileBtn && !loadProfileBtn.hasAttribute('data-listener-added')) {
            loadProfileBtn.addEventListener('click', () => this.loadProfile());
            loadProfileBtn.setAttribute('data-listener-added', 'true');
        }
        
        const editProfileBtn = document.getElementById('editProfileBtn');
        if (editProfileBtn && !editProfileBtn.hasAttribute('data-listener-added')) {
            console.log('Adding event listener to editProfileBtn'); // Debug line
            editProfileBtn.addEventListener('click', () => this.showEditProfileDialog());
            editProfileBtn.setAttribute('data-listener-added', 'true');
        } else if (editProfileBtn) {
            console.log('Event listener already added to editProfileBtn'); // Debug line
        }
        
        const deleteProfileBtn = document.getElementById('deleteProfileBtn');
        if (deleteProfileBtn && !deleteProfileBtn.hasAttribute('data-listener-added')) {
            deleteProfileBtn.addEventListener('click', () => this.deleteProfileDialog());
            deleteProfileBtn.setAttribute('data-listener-added', 'true');
        }
        
        // Preset management - prevent duplicate event listeners
        const savePresetBtn = document.getElementById('savePresetBtn');
        if (savePresetBtn && !savePresetBtn.hasAttribute('data-listener-added')) {
            savePresetBtn.addEventListener('click', () => this.showSavePresetDialog());
            savePresetBtn.setAttribute('data-listener-added', 'true');
        }
        
        const loadPresetBtn = document.getElementById('loadPresetBtn');
        if (loadPresetBtn && !loadPresetBtn.hasAttribute('data-listener-added')) {
            loadPresetBtn.addEventListener('click', () => this.loadPreset());
            loadPresetBtn.setAttribute('data-listener-added', 'true');
        }
        
        const editPresetBtn = document.getElementById('editPresetBtn');
        if (editPresetBtn && !editPresetBtn.hasAttribute('data-listener-added')) {
            editPresetBtn.addEventListener('click', () => this.showEditPresetDialog());
            editPresetBtn.setAttribute('data-listener-added', 'true');
        }
        
        const deletePresetBtn = document.getElementById('deletePresetBtn');
        if (deletePresetBtn && !deletePresetBtn.hasAttribute('data-listener-added')) {
            deletePresetBtn.addEventListener('click', () => this.deletePresetDialog());
            deletePresetBtn.setAttribute('data-listener-added', 'true');
        }
    }

    // Profile Management
    loadProfiles() {
        const stored = localStorage.getItem('basicProfiles');
        return stored ? JSON.parse(stored) : [];
    }

    saveProfiles() {
        localStorage.setItem('basicProfiles', JSON.stringify(this.profiles));
    }

    addProfile(name, satLo, bucLo, lnbLo) {
        const profile = {
            id: 'profile_' + Date.now(),
            name: name,
            satLo: satLo,
            bucLo: bucLo,
            lnbLo: lnbLo
        };
        this.profiles.push(profile);
        this.saveProfiles();
        this.populateProfiles();
        return profile;
    }

    getProfile(id) {
        return this.profiles.find(p => p.id === id);
    }

    updateProfile(updatedProfile) {
        const index = this.profiles.findIndex(p => p.id === updatedProfile.id);
        if (index !== -1) {
            this.profiles[index] = updatedProfile;
            this.saveProfiles();
            return true;
        }
        return false;
    }

    deleteProfile(id) {
        const index = this.profiles.findIndex(p => p.id === id);
        if (index !== -1) {
            this.profiles.splice(index, 1);
            this.saveProfiles();
            return true;
        }
        return false;
    }

    populateProfiles() {
        const select = document.getElementById('profileSelect');
        select.innerHTML = '<option value="">Select Profile</option>';
        
        this.profiles.forEach(profile => {
            const option = document.createElement('option');
            option.value = profile.id;
            option.textContent = `${profile.name} (SAT: ${profile.satLo}, BUC: ${profile.bucLo}, LNB: ${profile.lnbLo})`;
            select.appendChild(option);
        });
        
        // Reset dropdown value to prevent "Please select" messages
        select.value = '';
    }

    loadProfile() {
        const select = document.getElementById('profileSelect');
        const profileId = select.value;
        
        if (!profileId) {
            alert('Please select a profile to load');
            return;
        }

        const profile = this.getProfile(profileId);
        if (profile) {
            document.getElementById('satLo').value = profile.satLo;
            document.getElementById('bucLo').value = profile.bucLo;
            document.getElementById('lnbLo').value = profile.lnbLo;
            
            // Clear results when loading profile
            document.getElementById('ulResult').value = '';
            document.getElementById('dlResult').value = '';
            document.getElementById('txlResult').value = '';
            document.getElementById('rxlResult').value = '';
        }
    }

    showAddProfileDialog() {
        const satLo = document.getElementById('satLo').value;
        const bucLo = document.getElementById('bucLo').value;
        const lnbLo = document.getElementById('lnbLo').value;

        if (!satLo || !bucLo || !lnbLo) {
            alert('Please enter LO values before creating a profile');
            return;
        }

        const name = prompt('Enter profile name:');
        if (!name || name.trim() === '') {
            return;
        }

        this.addProfile(name.trim(), satLo, bucLo, lnbLo);
        alert('Profile added successfully!');
    }

    showEditProfileDialog() {
        const select = document.getElementById('profileSelect');
        const profileId = select.value;
        
        if (!profileId || profileId === '') {
            alert('Please select a profile to edit');
            return;
        }

        const profile = this.getProfile(profileId);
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
            <div style="background: white; padding: 20px; border-radius: 8px; min-width: 300px;">
                <h3 style="margin-top: 0;">Edit Profile</h3>
                <div style="margin-bottom: 10px;">
                    <label>Profile Name:</label>
                    <input type="text" id="editProfileName" value="${profile.name}" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>SAT LO (MHz):</label>
                    <input type="number" id="editSatLo" value="${profile.satLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>BUC LO (MHz):</label>
                    <input type="number" id="editBucLo" value="${profile.bucLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>LNB LO (MHz):</label>
                    <input type="number" id="editLnbLo" value="${profile.lnbLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="text-align: right; margin-top: 15px;">
                    <button id="cancelEditProfile" style="margin-right: 10px; padding: 8px 16px;">Cancel</button>
                    <button id="saveEditProfile" style="padding: 8px 16px; background: #007bff; color: white; border: none;">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle save
        document.getElementById('saveEditProfile').addEventListener('click', () => {
            const newName = document.getElementById('editProfileName').value.trim();
            const newSatLo = document.getElementById('editSatLo').value;
            const newBucLo = document.getElementById('editBucLo').value;
            const newLnbLo = document.getElementById('editLnbLo').value;

            if (!newName) {
                alert('Profile name is required');
                return;
            }

            if (!newSatLo || !newBucLo || !newLnbLo) {
                alert('All LO values are required');
                return;
            }

            const updatedProfile = {
                id: profile.id,
                name: newName,
                satLo: newSatLo,
                bucLo: newBucLo,
                lnbLo: newLnbLo
            };

            this.updateProfile(updatedProfile);
            this.populateProfiles();
            alert('Profile updated successfully!');
            document.body.removeChild(modal);
        });

        // Handle cancel
        document.getElementById('cancelEditProfile').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    deleteProfileDialog() {
        const select = document.getElementById('profileSelect');
        const profileId = select.value;
        
        if (!profileId) {
            alert('Please select a profile to delete');
            return;
        }

        const profile = this.getProfile(profileId);
        if (!profile) return;

        if (confirm(`Are you sure you want to delete profile "${profile.name}"?`)) {
            this.deleteProfile(profileId);
            this.populateProfiles();
            alert('Profile deleted successfully!');
            
            // Remove focus from delete button to prevent second click
            document.getElementById('deleteProfileBtn').blur();
        }
    }

    // Preset Management
    loadPresets() {
        const stored = localStorage.getItem('basicPresets');
        return stored ? JSON.parse(stored) : [];
    }

    savePresets() {
        localStorage.setItem('basicPresets', JSON.stringify(this.presets));
    }

    addPreset(name, satLo, bucLo, lnbLo, knownFreq, knownFreqType, results) {
        const preset = {
            id: 'preset_' + Date.now(),
            name: name,
            satLo: satLo,
            bucLo: bucLo,
            lnbLo: lnbLo,
            knownFreq: knownFreq,
            knownFreqType: knownFreqType,
            results: results
        };
        this.presets.push(preset);
        this.savePresets();
        this.populatePresets();
        return preset;
    }

    getPreset(id) {
        return this.presets.find(p => p.id === id);
    }

    populatePresets() {
        const select = document.getElementById('presetSelect');
        select.innerHTML = '<option value="">Select Preset</option>';
        
        this.presets.forEach(preset => {
            const option = document.createElement('option');
            option.value = preset.id;
            option.textContent = `${preset.name} (${preset.knownFreqType}: ${preset.knownFreq}, SAT: ${preset.satLo}, BUC: ${preset.bucLo}, LNB: ${preset.lnbLo})`;
            select.appendChild(option);
        });
        
        // Reset dropdown value to prevent "Please select" messages
        select.value = '';
    }

    loadPreset() {
        const select = document.getElementById('presetSelect');
        const presetId = select.value;
        
        if (!presetId || presetId === '') {
            alert('Please select a preset to load');
            return;
        }

        const preset = this.getPreset(presetId);
        if (preset) {
            // Load LO values
            document.getElementById('satLo').value = preset.satLo;
            document.getElementById('bucLo').value = preset.bucLo;
            document.getElementById('lnbLo').value = preset.lnbLo;
            
            // Set frequency type
            document.querySelector(`input[name="knownFreq"][value="${preset.knownFreqType}"]`).checked = true;
            
            // Trigger the update to enable correct input field
            const event = new Event('change');
            document.querySelector(`input[name="knownFreq"][value="${preset.knownFreqType}"]`).dispatchEvent(event);
            
            // Load the known frequency
            setTimeout(() => {
                if (preset.knownFreqType === 'ul') {
                    document.getElementById('ulResult').value = preset.knownFreq;
                } else if (preset.knownFreqType === 'dl') {
                    document.getElementById('dlResult').value = preset.knownFreq;
                } else if (preset.knownFreqType === 'txl') {
                    document.getElementById('txlResult').value = preset.knownFreq;
                } else if (preset.knownFreqType === 'rxl') {
                    document.getElementById('rxlResult').value = preset.knownFreq;
                }
                
                // Load results
                document.getElementById('ulResult').value = preset.results.ul;
                document.getElementById('dlResult').value = preset.results.dl;
                document.getElementById('txlResult').value = preset.results.txl;
                document.getElementById('rxlResult').value = preset.results.rxl;
            }, 100);
        }
    }

    showSavePresetDialog() {
        // Check if we have results to save
        const ulResult = document.getElementById('ulResult').value;
        const dlResult = document.getElementById('dlResult').value;
        const txlResult = document.getElementById('txlResult').value;
        const rxlResult = document.getElementById('rxlResult').value;

        if (!ulResult && !dlResult && !txlResult && !rxlResult) {
            alert('Please perform a calculation before saving a preset');
            return;
        }

        const name = prompt('Enter preset name:');
        if (!name || name.trim() === '') {
            return;
        }

        // Get current values
        const satLo = document.getElementById('satLo').value;
        const bucLo = document.getElementById('bucLo').value;
        const lnbLo = document.getElementById('lnbLo').value;
        const knownFreqType = document.querySelector('input[name="knownFreq"]:checked').value;
        
        let knownFreq;
        if (knownFreqType === 'ul') {
            knownFreq = parseFloat(ulResult);
        } else if (knownFreqType === 'dl') {
            knownFreq = parseFloat(dlResult);
        } else if (knownFreqType === 'txl') {
            knownFreq = parseFloat(txlResult);
        } else if (knownFreqType === 'rxl') {
            knownFreq = parseFloat(rxlResult);
        }

        const results = {
            ul: ulResult,
            dl: dlResult,
            txl: txlResult,
            rxl: rxlResult
        };

        this.addPreset(name.trim(), satLo, bucLo, lnbLo, knownFreq, knownFreqType, results);
        alert('Preset saved successfully!');
    }

    showEditPresetDialog() {
        const select = document.getElementById('presetSelect');
        const presetId = select.value;
        
        if (!presetId || presetId === '') {
            alert('Please select a preset to edit');
            return;
        }

        const preset = this.getPreset(presetId);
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
            <div style="background: white; padding: 20px; border-radius: 8px; min-width: 350px;">
                <h3 style="margin-top: 0;">Edit Preset</h3>
                <div style="margin-bottom: 10px;">
                    <label>Preset Name:</label>
                    <input type="text" id="editPresetName" value="${preset.name}" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>SAT LO (MHz):</label>
                    <input type="number" id="editPresetSatLo" value="${preset.satLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>BUC LO (MHz):</label>
                    <input type="number" id="editPresetBucLo" value="${preset.bucLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>LNB LO (MHz):</label>
                    <input type="number" id="editPresetLnbLo" value="${preset.lnbLo}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Known Frequency Type:</label>
                    <select id="editPresetFreqType" style="width: 100%; padding: 5px;">
                        <option value="UL" ${preset.knownFreqType === 'UL' ? 'selected' : ''}>Uplink (UL)</option>
                        <option value="DL" ${preset.knownFreqType === 'DL' ? 'selected' : ''}>Downlink (DL)</option>
                        <option value="TxL" ${preset.knownFreqType === 'TxL' ? 'selected' : ''}>Tx L-band (TxL)</option>
                        <option value="RxL" ${preset.knownFreqType === 'RxL' ? 'selected' : ''}>Rx L-band (RxL)</option>
                    </select>
                </div>
                <div style="margin-bottom: 10px;">
                    <label>Known Frequency (MHz):</label>
                    <input type="number" id="editPresetKnownFreq" value="${preset.knownFreq}" step="0.001" style="width: 100%; padding: 5px;">
                </div>
                <div style="text-align: right; margin-top: 15px;">
                    <button id="cancelEditPreset" style="margin-right: 10px; padding: 8px 16px;">Cancel</button>
                    <button id="saveEditPreset" style="padding: 8px 16px; background: #007bff; color: white; border: none;">Save</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Handle save
        document.getElementById('saveEditPreset').addEventListener('click', () => {
            const newName = document.getElementById('editPresetName').value.trim();
            const newSatLo = document.getElementById('editPresetSatLo').value;
            const newBucLo = document.getElementById('editPresetBucLo').value;
            const newLnbLo = document.getElementById('editPresetLnbLo').value;
            const newFreqType = document.getElementById('editPresetFreqType').value;
            const newKnownFreq = document.getElementById('editPresetKnownFreq').value;

            if (!newName) {
                alert('Preset name is required');
                return;
            }

            if (!newSatLo || !newBucLo || !newLnbLo || !newKnownFreq) {
                alert('All LO values and known frequency are required');
                return;
            }

            const updatedPreset = {
                id: preset.id,
                name: newName,
                satLo: newSatLo,
                bucLo: newBucLo,
                lnbLo: newLnbLo,
                knownFreqType: newFreqType,
                knownFreq: newKnownFreq,
                results: preset.results
            };

            this.updatePreset(updatedPreset);
            this.populatePresets();
            alert('Preset updated successfully!');
            document.body.removeChild(modal);
        });

        // Handle cancel
        document.getElementById('cancelEditPreset').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    deletePresetDialog() {
        const select = document.getElementById('presetSelect');
        const presetId = select.value;
        
        if (!presetId) {
            alert('Please select a preset to delete');
            return;
        }

        const preset = this.getPreset(presetId);
        if (!preset) return;

        if (confirm(`Are you sure you want to delete preset "${preset.name}"?`)) {
            this.deletePreset(presetId);
            this.populatePresets();
            alert('Preset deleted successfully!');
            
            // Remove focus from delete button to prevent second click
            document.getElementById('deletePresetBtn').blur();
        }
    }

    updatePreset(updatedPreset) {
        const index = this.presets.findIndex(p => p.id === updatedPreset.id);
        if (index !== -1) {
            this.presets[index] = updatedPreset;
            this.savePresets();
            this.populatePresets();
            return true;
        }
        return false;
    }

    deletePreset(id) {
        const index = this.presets.findIndex(p => p.id === id);
        if (index !== -1) {
            this.presets.splice(index, 1);
            this.savePresets();
            this.populatePresets();
            return true;
        }
        return false;
    }

    deleteProfile(id) {
        const index = this.profiles.findIndex(p => p.id === id);
        if (index !== -1) {
            this.profiles.splice(index, 1);
            this.saveProfiles();
            this.populateProfiles();
            return true;
        }
        return false;
    }
}

// Initialize Basic Profile Manager
document.addEventListener('DOMContentLoaded', function() {
    window.basicProfileManager = new BasicProfileManager();
});
