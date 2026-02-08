// --- 1. DATA POOLS (Adjatok hozzá még néhány tárgyat/kasztot!) ---

const CLASSES = [
    { type: "Warrior", hpMult: 1.2, atkMult: 0.8, style: "adventurer" },
    { type: "Mage", hpMult: 0.8, atkMult: 1.4, style: "adventurer-neutral" },
    { type: "Rogue", hpMult: 0.9, atkMult: 1.2, style: "croodles" },
    { type: "Tank", hpMult: 1.5, atkMult: 0.6, style: "bottts" },
    { type: "Beast", hpMult: 1.3, atkMult: 0.9, style: "fun-emoji" }
];

const WEAPONS = [
    { name: "Greatsword", bonus: 5, icon: "https://img.icons8.com/color/48/sword.png" },
    { name: "Magic Wand", bonus: 6, icon: "https://img.icons8.com/color/48/magical-scroll.png" },
    { name: "Battle Pickaxe", bonus: 7, icon: "https://img.icons8.com/color/48/pickaxe.png" },
    { name: "Dagger", bonus: 3, icon: "https://img.icons8.com/color/48/knife.png" },
    { name: "Plasma Gun", bonus: 8, icon: "https://img.icons8.com/color/48/gun.png" },
    { name: "Magical Pancake", bonus: 1, icon: "https://img.icons8.com/color/48/pancake.png" } 
];

const ABILITIES = [
    { name: "Double Strike", desc: "Attacked twice!", chance: 0.25 },
    { name: "Heal", desc: "Healed 15 HP!", chance: 0.15 },
    { name: "Critical Hit", desc: "Dealt 200% damage!", chance: 0.15 },
    { name: "Lifesteal", desc: "Stole health!", chance: 0.2 },
    { name: "Frenzy", desc: "Went berserk!", chance: 0.1 }
];

const NAMES = ["Arin", "Balthazar", "Cyber", "Drax", "Elara", "Farg", "Grom", "Helix", "Ignis", "Jinx", "Korg", "Luna", "Morthos", "Nyx", "Orion"];

// --- 2. GAME STATE (Változók) ---

let wallet = 100; // Szorgalmi: localStorage-t használni
let p1 = {};
let p2 = {};
let battleInterval; // Az időzítő változója
let currentBet = 0;
let pickedWinner = "";

// Segédfüggvény: Véletlen elem kiválasztása tömbből
function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

// --- 3. GENERATION ---

function generateCharacter(isPlayer2 = false, targetPower = null) {
    const charClass = getRandomItem(CLASSES);
    const charWeapon = getRandomItem(WEAPONS);
    const charAbility = getRandomItem(ABILITIES);
    const charName = getRandomItem(NAMES) + " the " + charClass.type;

    let hp = Math.floor(100 + Math.random() * 50);
    let atk = Math.floor(10 + Math.random() * 10);

    hp = Math.floor(hp * charClass.hpMult);
    atk = Math.floor(atk * charClass.atkMult);

    return {
        name: charName,
        class: charClass,
        hp: hp,
        maxHp: hp,
        atk: atk,
        weapon: charWeapon,
        ability: charAbility,
        img: "https://api.dicebear.com/9.x/" + charClass.style + "/svg?seed=" + charName,
    }
}

function generateNewFight() {
    // 1. Generáljuk le P1-et
    p1 = generateCharacter();
    
    // 2. Számoljuk ki P1 erejét (HP + Atk * 8)
    const p1Power = p1.hp + (p1.atk * 8);

    // 3. Generáljuk le P2-t (a targetPower alapján)
    p2 = generateCharacter(true, p1Power);

    // 4. Frissítsük a UI-t és töröljük a logot
    updateUI();
    document.getElementById('battle-log').innerHTML = "<p>Waiting for fight initialization...</p>";
    document.getElementById('reset-btn').classList.add('hidden');
    
    // Gombok visszakapcsolása
    document.getElementById('bet-input').disabled = false;
    document.querySelector('.btn-left').disabled = false;
    document.querySelector('.btn-right').disabled = false;
}


// --- 4. UI UPDATE (Feladat!) ---

function updateUI() {
    // Wallet frissítése
    document.getElementById('wallet-amount').textContent = wallet;

    // Kártyák frissítése
    renderCard('p1', p1);
    renderCard('p2', p2);
}

    function renderCard(id, char) {
        // 1. Alap adatok kiírása (Szöveges tartalom)
        // A backtick (`) segítségével illesztjük be az ID-t (pl: "p1-name" vagy "p2-name") ugyanaz mintha id + "-name" et irnank
        document.getElementById(`${id}-name`).textContent = char.name;
        document.getElementById(`${id}-class`).textContent = char.class.type;
        document.getElementById(`${id}-atk`).textContent = char.atk;
        document.getElementById(`${id}-ability`).textContent = char.ability.name;

        // 2. Kép beállítása (src attribútum)
        document.getElementById(`${id}-img`).src = char.img;
        
        // Fegyver adatok
        document.getElementById(`${id}-weapon`).textContent = char.weapon.name;
        document.getElementById(`${id}-weapon-img`).src = char.weapon.icon;

        // 3. Életerő (HP) Szöveg frissítése
        const currentHp = Math.max(0, char.hp); // Biztosítjuk, hogy ne írjunk ki negatív számot (Math.max)
        document.getElementById(`${id}-hp`).textContent = currentHp;
        document.getElementById(`${id}-max-hp`).textContent = char.maxHp;

        // 4. HP BAR (Az Életerő Csík) - A "Matek" rész
        // Kiszámoljuk, hány százaléka van meg az életnek
        const hpPercent = (currentHp / char.maxHp) * 100;

        // Megkeressük a színes csíkot a HTML-ben
        const hpFill = document.getElementById(`${id}-hp-fill`);
        
        // Beállítjuk a CSS szélességét százalékban
        hpFill.style.width = `${hpPercent}%`;

        // EXTRA: Színváltás (Ha 30% alatt van, legyen piros, amúgy zöld)
        if (hpPercent < 30) {
            hpFill.style.backgroundColor = "#ef4444"; // Piros
        } else {
            hpFill.style.backgroundColor = "#22c55e"; // Zöld
        }
    }



function logMessage(msg, colorClass) {
    const log = document.getElementById('battle-log');
    const p = document.createElement('p');
    p.innerHTML = msg;
    p.style.color = colorClass; // pl. "green" vagy "red"
    log.appendChild(p);
    log.scrollTop = log.scrollHeight; // Automatikus görgetés alulra
}

// --- 5. BATTLE LOGIC (Feladat!) ---

function startBattle(selection) {
    // FELADAT: 
    // 1. Olvassuk ki a tétet (bet-input value).
    const betInput = document.getElementById('bet-input');
    const bet = parseInt(betInput.value);
    
    // 2. Ellenőrizzük: Van elég pénze? Érvényes a szám?
    if (!bet || isNaN(bet) || bet <= 0 || bet > wallet) {
        alert('Érvénytelen tét!');
        return;
    }
    
    // 3. Ha oké: Vonjuk le a pénzt, tiltsuk le a gombokat.
    wallet -= bet;
    currentBet = bet;
    pickedWinner = selection;
    updateUI();
    
    betInput.disabled = true;
    document.querySelector('.btn-left').disabled = true;
    document.querySelector('.btn-right').disabled = true;
    
    // 4. Indítsuk el a harcot időzítővel:
    battleInterval = setInterval(playTurn, 800);
}

function playTurn() {
    if (p1.hp <= 0 || p2.hp <= 0) {
        return;
    }

    const isP1Turn = Math.random() > 0.5; 

    if (isP1Turn) {
        performAttack(p1, p2, 'p1', 'p2');
    } else {
        performAttack(p2, p1, 'p2', 'p1');
    }
}

function performAttack(attacker, defender, atkId, defId) {
    // FELADAT:
    // 1. Számoljuk ki a sebzést (Atk + Weapon + Random(0-6))
    let damage = attacker.atk + attacker.weapon.bonus + Math.floor(Math.random() * 6);
    
    // 2. EXTRA: Aktiválódik a képesség? (attacker.ability.chance)
    let abilityTriggered = false;
    if (Math.random() < attacker.ability.chance) {
        abilityTriggered = true;
        damage *= 1.5; // 50%-os sebzés növekedés
    }
    
    // 3. Vonjuk le az életet a védőtől (defender.hp -= dmg)
    defender.hp -= damage;
    
    // 4. Hívjuk meg az updateUI()-t és a logMessage()-et
    let message = `<strong>${attacker.name}</strong> támadott az <strong>${defender.name}</strong>-re! </br> Sebzés: <span style="color: red;">-${Math.floor(damage)}</span>`;
    
    if (abilityTriggered) {
        message += ` <br/> 🔥 ${attacker.ability.desc}`;
    }
    
    logMessage(message, 'white');
    updateUI();
    
    // ANIMÁCIÓ TIPP (SZORGALMI): 
    const card = document.getElementById(`${defId}-card`);
    card.classList.add('hit-shake');
    setTimeout(() => card.classList.remove('hit-shake'), 300);
    
    // Ellenőrizzük, vége van-e a harcnak
    if (defender.hp <= 0) {
        clearInterval(battleInterval);
        endGame(attacker.name, (atkId === 'p1' ? 'p1' : 'p2'));
    }
}

function endGame(winner, winnerId) {
    clearInterval(battleInterval); // Állítsd meg az időzítőt!

    // FELADAT:
    // 1. Nézzük meg, nyert-e a felhasználó (winnerId === pickedWinner)
    const playerWon = winnerId === pickedWinner;
    
    // 2. Ha nyert, adjuk hozzá a nyereményt a wallethoz.
    if (playerWon) {
        const winnings = currentBet * 2;
        wallet += winnings;
        logMessage(`<strong>🎉 NYERTÉL! +${winnings} arany!</strong>`, 'gold');
    } else {
        logMessage(`<strong>❌ VESZTETTÉL! Nem a megfelelő harcost választad!</strong>`, '#ff6b6b');
    }
    
    // 3. Írjuk ki az eredményt a logba.
    logMessage(`<strong>${winner}</strong> nyert!`, 'yellow');
    
    // 4. Jelenítsük meg az "Új Ellenfél" gombot (reset-btn).
    updateUI();
    document.getElementById('reset-btn').classList.remove('hidden');
}

// Induláskor generáljunk egy harcot
generateNewFight();