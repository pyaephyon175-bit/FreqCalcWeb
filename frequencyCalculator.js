/**
 * Basic Frequency Calculator
 * Implements standard satellite frequency conversion formulas
 */
class FrequencyCalculator {
    constructor(satLoMHz, bucLoMHz, lnbLoMHz) {
        this.satLoMHz = satLoMHz;
        this.bucLoMHz = bucLoMHz;
        this.lnbLoMHz = lnbLoMHz;
    }

    /**
     * Calculate all frequencies when Uplink (UL) is known.
     * Formulas used:
     * - DL = UL - SAT_LO
     * - TX_L = UL - BUC_LO
     * - RX_L = LNB_LO - (UL - SAT_LO)
     */
    fromUl(ulMHz) {
        const dlMHz = ulMHz - this.satLoMHz;
        const txLMHz = ulMHz - this.bucLoMHz;
        const rxLMHz = this.lnbLoMHz - (ulMHz - this.satLoMHz);
        
        return {
            ulMHz: ulMHz,
            dlMHz: dlMHz,
            txLMHz: txLMHz,
            rxLMHz: rxLMHz
        };
    }

    /**
     * Calculate all frequencies when Downlink (DL) is known.
     * Formulas used:
     * - UL = DL + SAT_LO
     * - TX_L = (DL + SAT_LO) - BUC_LO
     * - RX_L = LNB_LO - DL
     */
    fromDl(dlMHz) {
        const ulMHz = dlMHz + this.satLoMHz;
        const txLMHz = (dlMHz + this.satLoMHz) - this.bucLoMHz;
        const rxLMHz = this.lnbLoMHz - dlMHz;
        
        return {
            ulMHz: ulMHz,
            dlMHz: dlMHz,
            txLMHz: txLMHz,
            rxLMHz: rxLMHz
        };
    }

    /**
     * Calculate all frequencies when Tx L-band (TX L) is known.
     * Formulas used:
     * - UL = TX_L + BUC_LO
     * - DL = (TX_L + BUC_LO) - SAT_LO
     * - RX_L = LNB_LO - ((TX_L + BUC_LO) - SAT_LO)
     */
    fromTxL(txLMHz) {
        const ulMHz = txLMHz + this.bucLoMHz;
        const dlMHz = (txLMHz + this.bucLoMHz) - this.satLoMHz;
        const rxLMHz = this.lnbLoMHz - ((txLMHz + this.bucLoMHz) - this.satLoMHz);
        
        return {
            ulMHz: ulMHz,
            dlMHz: dlMHz,
            txLMHz: txLMHz,
            rxLMHz: rxLMHz
        };
    }

    /**
     * Calculate all frequencies when Rx L-band (RX L) is known.
     * Formulas used:
     * - UL = (LNB_LO - RX_L) + SAT_LO
     * - DL = LNB_LO - RX_L
     * - TX_L = ((LNB_LO - RX_L) + SAT_LO) - BUC_LO
     */
    fromRxL(rxLMHz) {
        const ulMHz = (this.lnbLoMHz - rxLMHz) + this.satLoMHz;
        const dlMHz = this.lnbLoMHz - rxLMHz;
        const txLMHz = ((this.lnbLoMHz - rxLMHz) + this.satLoMHz) - this.bucLoMHz;
        
        return {
            ulMHz: ulMHz,
            dlMHz: dlMHz,
            txLMHz: txLMHz,
            rxLMHz: rxLMHz
        };
    }

    /**
     * Format a frequency value to 3 decimal places for display.
     */
    static formatFrequency(value) {
        return value.toFixed(3);
    }

    /**
     * Parse a string value to a number with validation.
     */
    static parseFrequency(value) {
        const parsed = parseFloat(value);
        return isNaN(parsed) ? null : parsed;
    }
}

// Initialize Basic Calculator
document.addEventListener('DOMContentLoaded', function() {
    const satLoInput = document.getElementById('satLo');
    const bucLoInput = document.getElementById('bucLo');
    const lnbLoInput = document.getElementById('lnbLo');
    const knownFreqInputs = document.querySelectorAll('input[name="knownFreq"]');
    const calculateBtn = document.getElementById('basicCalculateBtn');
    const clearBtn = document.getElementById('basicClearBtn');

    // Result inputs
    const ulResult = document.getElementById('ulResult');
    const dlResult = document.getElementById('dlResult');
    const txlResult = document.getElementById('txlResult');
    const rxlResult = document.getElementById('rxlResult');

    // Update input fields based on radio selection
    function updateInputFields() {
        const selectedFreq = document.querySelector('input[name="knownFreq"]:checked').value;
        
        // Clear all result fields first
        ulResult.value = '';
        dlResult.value = '';
        txlResult.value = '';
        rxlResult.value = '';
        
        // Enable only the selected input, disable others
        ulResult.disabled = selectedFreq !== 'ul';
        dlResult.disabled = selectedFreq !== 'dl';
        txlResult.disabled = selectedFreq !== 'txl';
        rxlResult.disabled = selectedFreq !== 'rxl';
        
        // Move focus to the enabled input
        if (selectedFreq === 'ul') ulResult.focus();
        else if (selectedFreq === 'dl') dlResult.focus();
        else if (selectedFreq === 'txl') txlResult.focus();
        else if (selectedFreq === 'rxl') rxlResult.focus();
    }

    // Calculate frequencies
    function calculateFrequencies() {
        const satLo = FrequencyCalculator.parseFrequency(satLoInput.value);
        const bucLo = FrequencyCalculator.parseFrequency(bucLoInput.value);
        const lnbLo = FrequencyCalculator.parseFrequency(lnbLoInput.value);
        
        if (satLo === null || bucLo === null || lnbLo === null) {
            alert('Please enter valid LO values');
            return;
        }

        const calculator = new FrequencyCalculator(satLo, bucLo, lnbLo);
        const selectedFreq = document.querySelector('input[name="knownFreq"]:checked').value;
        let result;

        switch (selectedFreq) {
            case 'ul':
                const ulValue = FrequencyCalculator.parseFrequency(ulResult.value);
                if (ulValue === null) {
                    alert('Please enter a valid Uplink frequency');
                    return;
                }
                result = calculator.fromUl(ulValue);
                break;
            case 'dl':
                const dlValue = FrequencyCalculator.parseFrequency(dlResult.value);
                if (dlValue === null) {
                    alert('Please enter a valid Downlink frequency');
                    return;
                }
                result = calculator.fromDl(dlValue);
                break;
            case 'txl':
                const txlValue = FrequencyCalculator.parseFrequency(txlResult.value);
                if (txlValue === null) {
                    alert('Please enter a valid Tx L-band frequency');
                    return;
                }
                result = calculator.fromTxL(txlValue);
                break;
            case 'rxl':
                const rxlValue = FrequencyCalculator.parseFrequency(rxlResult.value);
                if (rxlValue === null) {
                    alert('Please enter a valid Rx L-band frequency');
                    return;
                }
                result = calculator.fromRxL(rxlValue);
                break;
        }

        // Display results
        ulResult.value = FrequencyCalculator.formatFrequency(result.ulMHz);
        dlResult.value = FrequencyCalculator.formatFrequency(result.dlMHz);
        txlResult.value = FrequencyCalculator.formatFrequency(result.txLMHz);
        rxlResult.value = FrequencyCalculator.formatFrequency(result.rxLMHz);
    }

    // Clear all fields
    function clearFields() {
        satLoInput.value = '2225';
        bucLoInput.value = '4900';
        lnbLoInput.value = '5150';
        
        ulResult.value = '';
        dlResult.value = '';
        txlResult.value = '';
        rxlResult.value = '';
        
        // Reset radio selection
        document.querySelector('input[name="knownFreq"][value="ul"]').checked = true;
        updateInputFields();
    }

    // Event listeners
    knownFreqInputs.forEach(input => {
        input.addEventListener('change', updateInputFields);
    });

    calculateBtn.addEventListener('click', calculateFrequencies);
    clearBtn.addEventListener('click', clearFields);

    // Add enter key support for calculation
    [ulResult, dlResult, txlResult, rxlResult].forEach(input => {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                calculateFrequencies();
            }
        });
    });

    // Initialize
    updateInputFields();
});
