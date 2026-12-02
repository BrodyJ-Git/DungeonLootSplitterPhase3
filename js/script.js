// Initial event setup
document.getElementById("party").addEventListener("input", checkValidParty);
document.getElementById("split").addEventListener("click", updateUI);
document.getElementById("add").addEventListener("click", addLoot);
document.getElementById("reset").addEventListener("click", reset);
document.getElementById("warning").hidden = true;

const STORAGE_KEY = "lootSplitterState";

// Intial variable setting
let loot = [];

let totalLootValue = 0;
let warningText = "";
let lootText = "";

let partySize = 1;
let partyLootSplit = 0;

let validSplit = false;
let validLoot = true;

// initial restore
restoreState();
updateUI();

function checkValidParty()
{
    // function specifically for when the party input is updated
    // it splits loot which also checks if the party is valid
    // then it saves state and updates ui
    splitLoot();
    saveState();
    updateUI();
}

function splitLoot()
{
    partySize = parseFloat(document.getElementById("party").value);

    // checks if party members is valid
    if (!isNaN(partySize) && partySize > 0 && partySize % 1 == 0)
    {
        // if valid it hides the warning and splits then displays
        validSplit = true;
        partyLootSplit = totalLootValue / partySize;
        document.getElementById("lootSplit").innerHTML = `Loot Per Party Member: $${partyLootSplit.toFixed(2)}`;
    }
    else { validSplit = false; }
}

function addLoot()
{
    // gets and sets the item inserted
    let itemName = document.getElementById("name").value;
    let itemValue = parseFloat(document.getElementById("itemValue").value);
    let quantity = parseInt(document.getElementById("quantity").value);

    // Validation sequence that checks valid name, valid value, and valid quantity
    validLoot = false;
    if (itemName === "") { warningText = "A loot name is required"; }
    else if (isNaN(itemValue)) { warningText = "Loot value is not valid"; }
    else if (itemValue < 0) { warningText = "Loot value cannot be negative"; }
    else if (isNaN(quantity)) { warningText = "Quantity is not valid"; }
    else if (quantity <= 0) { warningText = "Quantity cannot be zero or negative"; }
    else
    {
        // hides warning text and creates and adds valid item to array. It then saves state
        validLoot = true;
        let newItem = {name: itemName, value: itemValue, quantity: quantity};
        loot.push(newItem);
        saveState();
    }  

    updateUI();
}

function removeLoot(itemIndex)
{
    // removes item at specified index then saves state and then updates UI
    loot.splice(itemIndex, 1);
    saveState();
    updateUI();
}

function updateUI()
{
    // clears current loot rows
    let lootRows = document.getElementById("lootRows");
    lootRows.innerHTML = "";

    if (loot.length > 0)
    {
        // loop that adds up value. For readability could be combined with loop below
        totalLootValue = 0;
        for (let i = 0; i < loot.length; i++)
        {
            totalLootValue += (parseFloat(loot[i].value) * parseInt(loot[i].quantity));
        }

        // loop that refreshes the loot list and adds new item
        for (let i = 0; i < loot.length; i++)
        {
            let row = document.createElement("div");
            row.className = "loot-row";

            let nameCell = document.createElement("div");
            nameCell.className = "loot-cell";
            nameCell.innerText = loot[i].name;

            let valueCell = document.createElement("div");
            valueCell.className = "loot-cell";
            valueCell.innerText = loot[i].value.toFixed(2);

            let quantityCell = document.createElement("div");
            quantityCell.className = "loot-cell";
            quantityCell.innerText = loot[i].quantity;

            let actionCell = document.createElement("div");
            actionCell.className = "loot-cell loot-actions";

            let removeBtn = document.createElement("button");
            removeBtn.innerText = "Remove";
            removeBtn.addEventListener("click", function () {
            removeLoot(i);
            });

            actionCell.appendChild(removeBtn);

            row.appendChild(nameCell);
            row.appendChild(valueCell);
            row.appendChild(quantityCell);
            row.appendChild(actionCell);

            lootRows.appendChild(row);
        }

        splitLoot();

        // if split is valid update and show all split totals else hide it all
        if (validSplit === true)
        {
            document.getElementById("totalSplit").hidden = false;
            document.getElementById("lootSplit").hidden = false;
            document.getElementById("totalSplit").innerHTML = `Total Loot: $${totalLootValue.toFixed(2)}`;
            document.getElementById("split").disabled = false;
        }
        else
        {
            document.getElementById("totalSplit").hidden = true;
            document.getElementById("lootSplit").hidden = true;
            document.getElementById("split").disabled = true;
        }

        // show and update totals
        document.getElementById("totalLoot").hidden = false;
        document.getElementById("totalLoot").innerHTML = `Total Loot: $${totalLootValue.toFixed(2)}`;
        document.getElementById("noLootMessage").hidden = true;
    }
    else
    {
        // hide all totals and disable split button
        document.getElementById("lootSplit").hidden = true;
        document.getElementById("totalSplit").hidden = true;
        document.getElementById("totalLoot").hidden = true;
        document.getElementById("noLootMessage").hidden = false;
        document.getElementById("split").disabled = true;
    }

    // if recently added loot isn't valid show warning else hide it
    if (validLoot == false)
    {
        document.getElementById("warning").hidden = false;
        document.getElementById("warning").innerHTML = warningText;
    }
    else
    {
        document.getElementById("warning").hidden = true;
    }
}

function saveState()
{
    // checks if the party size was valid if not then it is set to 1
    let validPartySize = 1;

    if (validSplit == true)
    {
        validPartySize = partySize;
    }

    // saveData is set to an object and then saved to local storage
    let saveData = {loot: loot, party: validPartySize};

    localStorage.setItem(STORAGE_KEY, JSON.stringify(saveData));
}

function restoreState()
{
    // checks if data is available or broken and then loads it.
    let succesfulParse = true;
    let dataToLoad;
    let lootToLoad;
    try
    {
        succesfulParse = true;
        dataToLoad = JSON.parse(localStorage.getItem(STORAGE_KEY));
        lootToLoad = dataToLoad.loot;
    }
    catch(e)
    {
        succesfulParse = false;
    }

    if (succesfulParse == true)
    {
        // In case any data is corrupted it removes any non valid items
        // it then restores party size and party input
        if (dataToLoad != null)
        {
            if (Array.isArray(lootToLoad) == true)
            {
                let validLoot = [];

                for (let i = 0; i < lootToLoad.length; i++)
                {
                    let currentItemName = lootToLoad[i].name;
                    let currentItemValue = lootToLoad[i].value;
                    let currentItemQuantity = lootToLoad[i].quantity;

                    if (currentItemName != "" && !isNaN(currentItemValue) && currentItemValue >= 0 && !isNaN(currentItemQuantity) && currentItemQuantity > 0)
                    {
                        validLoot.push(lootToLoad[i]);
                    }
                }

                loot = validLoot;  
            }
            partySize = dataToLoad.party;
            document.getElementById("party").value = partySize;
        }
    }
    else
    {
        // if no valid loot it resets to defaults
        loot = [];

        partySize = 1;
        document.getElementById("party").value = partySize;
    }
}

function reset()
{
    // resets data in memory and inputs then removes the local storage data
    loot = [];

    partySize = 1;
    document.getElementById("party").value = partySize;

    localStorage.removeItem(STORAGE_KEY);
    updateUI();
}