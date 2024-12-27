let arch = "x64";

/* CONSTANTS */

const EXAMPLE_X86 = "MOV EAX, 0xffffffff\nPUSH EAX\n[...]";
const EXAMPLE_X64 = "MOV RAX, 0xffffffffffffffff\nPUSH RAX\n[...]";
const EXAMPLE_ARM64 = "MOV X0, 0xffffffffffffffff\nPUSH X0\n[...]";

/* INPUT REACTIONS */

function about()
{
    alert("strhex - by Frank01001\n\nA set of utils for conversion between strings and hex and packing them in assembly code.");
}

function inputChangeHandler()
{
    // Get refs
    let input = document.getElementById("stringInput").value;

    // Escape any \\x[0-9a-fA-F]{2,2}
    input = input.replace(/\\x[0-9a-fA-F]{2,2}/g, (match) => {
        return String.fromCharCode(parseInt(match.slice(2), 16));
    });

    let hexOutputBox = document.getElementById("hexOutput");
    let assemblyOutputBox = document.getElementById("assemblyCode");

    let isEmpty = input.length === 0;

    if (isEmpty)
    {
        hexOutputBox.value = "";
        assemblyOutputBox.value = "";
    }
    else
    {
        // Convert
        let hex = stringToHexstring(input);
        let assembly = stringToAssembly(input, arch);

        // Update
        hexOutputBox.value = hex;
        assemblyOutputBox.value = assembly;

        renderStack(input, arch);
    }
}

function stringToAssembly(input, architecture)
{
    // Determine the word size in bytes
    let wordSize = (architecture === "x86" ? 4 : 8);

    let assembly = "";
    let integers = stringToIntegers(input, wordSize);

    switch(architecture)
    {
        case "x64":
            for (let i = 0; i < integers.length; i++)
            {
                assembly += "MOV RAX, 0x" + integers[i].toString(16) + "\nPUSH RAX\n";
            }

            assembly += "MOV RDI, RSP\n";
            break;
        case "x86":
            for (let i = 0; i < integers.length; i++)
            {
                assembly += "MOV EAX, 0x" + integers[i].toString(16) + "\nPUSH EAX\n";
            }

            assembly += "MOV EBX, ESP\n";
            break;
        case "arm64":
            for (let i = 0; i < integers.length; i++)
            {
                assembly += "MOV X0, 0x" + integers[i].toString(16) + "\n";
                assembly += "SUB SP, SP, #8\n";
                assembly += "STR X0, [SP]\n";
            }

            assembly += `MOV X0, SP\n`;
        
            break;
        default:
            alert("Invalid architecture: " + architecture);
            return;
    }

    return assembly;
}

function selectArch(newArch)
{
    // No change
    if (arch === newArch)
    {
        return;
    }
    
    // Button highlighting
    switch(newArch)
    {
        case "x64":
            document.getElementById("intel-x64-btn").classList.add("active");
            document.getElementById("intel-x86-btn").classList.remove("active");
            document.getElementById("arm64-btn").classList.remove("active");

            document.getElementById("assemblyCode").placeholder = EXAMPLE_X64;
            break;
        case "x86":
            document.getElementById("intel-x86-btn").classList.add("active");
            document.getElementById("intel-x64-btn").classList.remove("active");
            document.getElementById("arm64-btn").classList.remove("active");

            document.getElementById("assemblyCode").placeholder = EXAMPLE_X86;
            break;
        case "arm64":
            document.getElementById("arm64-btn").classList.add("active");
            document.getElementById("intel-x64-btn").classList.remove("active");
            document.getElementById("intel-x86-btn").classList.remove("active");

            document.getElementById("assemblyCode").placeholder = EXAMPLE_ARM64;
            break;
        default:
            alert("Invalid architecture.");
            return;
    }

    arch = newArch;

    inputChangeHandler();
}


function renderStack(inputString, architecture)
{
    let wordSize = (architecture == "x86" ? 4 : 8);

    // Clear the stack container
    const stackView = document.getElementById('stackView');
    stackView.innerHTML = '';

    // Helper function to format a block
    function formatBlock(block) {
        return block
            .split('')
            .map(char => {
                const code = char.charCodeAt(0);
                return code >= 0x20 && code < 0x7f ? char : `\\x${code.toString(16).padStart(2, '0')}`;
            })
            .join('');
    }

    // If the last char is not a null byte, add one
    if (inputString[inputString.length - 1] !== '\0')
    {
        inputString += '\0';
    }

    // Pad to multiple of wordSize
    if (inputString.length % wordSize !== 0)
    {
        inputString += '\0'.repeat(wordSize - inputString.length % wordSize);
    }

    // Break the input string into word-size blocks
    const numBlocks = Math.ceil(inputString.length / wordSize);
    const numDigits = Math.max(2, Math.ceil(Math.log2(numBlocks) / Math.log2(16)));

    for (let i = 0; i < numBlocks; i++) {
        const block = inputString.slice(i * wordSize, (i + 1) * wordSize);
        const formattedBlock = formatBlock(block);
        const address = "0x" + (i * wordSize).toString(16).padStart(numDigits, '0');

        // Create wrapper div for address and block
        const blockWrapper = document.createElement('div');
        blockWrapper.className = 'stack-block-wrapper';

        // Create address element
        const addressElement = document.createElement('div');
        addressElement.className = 'stack-address';
        addressElement.textContent = address;

        // Create stack block without address
        const stackBlock = document.createElement('div');
        stackBlock.className = 'stack-block';
        stackBlock.textContent = formattedBlock;

        switch (architecture) {
            case "x64":
                sp_name = "rsp";
                stackBlock.style.width = "24rem";
                break;
            case "x86":
                sp_name = "esp";
                stackBlock.style.width = "15rem";
                break;
            case "arm64":
                sp_name = "sp";
                stackBlock.style.width = "24rem";
                break;
        }

        // Add RSP pointer to the last block
        if (i === 0) {
            const rspPointer = document.createElement('div');
            rspPointer.className = 'rsp-pointer';
            rspPointer.textContent = '\u2190 ' + sp_name;
            blockWrapper.appendChild(addressElement);
            blockWrapper.appendChild(stackBlock);
            blockWrapper.appendChild(rspPointer);
        } else {
            blockWrapper.appendChild(addressElement);
            blockWrapper.appendChild(stackBlock);
        }

        stackView.prepend(blockWrapper);
    }
}

function copyToClipboard(elementId)
{
    let element = document.getElementById(elementId);
    navigator.clipboard.writeText(element.value);
}

/* CONVERSION FUNCTIONS */

function stringToHexstring(input)
{
    // Format \xFF\xFF\xFF\xFF
    let hex = "";
    for (let i = 0; i < input.length; i++)
    {
        hex += "\\x" + input.charCodeAt(i).toString(16);
    }

    // Add terminating null byte
    hex += "\\x00";
    
    return hex;
}

function stringToIntegers(input, wordSize) {

    // Helper function to convert a block of characters to a little-endian integer
    function charsToLittleEndianInt(block) {
        let value = BigInt(0);
        for (let i = 0; i < block.length; i++) {
            value |= BigInt(block.charCodeAt(i)) << BigInt(i * 8);
        }
        return value;
    }

    let result = [];

    // Process the input string in blocks of wordSize characters
    for (let i = 0; i < input.length; i += wordSize) {
        let block = input.slice(i, i + wordSize);
        result.push(charsToLittleEndianInt(block));
    }

    // If the input length is not a multiple of wordSize, pad the last block with zeroes
    // to terminate the string
    if (input.length % wordSize === 0) {
        result.push(0);
    }

    // Invert the order of the integers (stack grows downwards)
    result.reverse();

    return result;
}