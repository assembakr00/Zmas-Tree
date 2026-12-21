const firebaseConfig = {
    apiKey: "AIzaSyBM-lDeEBsK94VnDq4czgHp7JtSYYDutRw",
    authDomain: "zmas-tree.firebaseapp.com",
    databaseURL: "https://zmas-tree-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "zmas-tree",
    storageBucket: "zmas-tree.firebasestorage.app",
    messagingSenderId: "139324393531",
    appId: "1:139324393531:web:51f172ff89bc2661ff341e"
};

firebase.initializeApp(firebaseConfig);
const notebook = firebase.database().ref("gifts");

const tree = document.getElementById("tree");
const count = document.getElementById("count");
const hint = document.getElementById("hint");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");

const writeBox = document.getElementById("writeBox");
const form = document.getElementById("form");
const nameInput = document.getElementById("nameInput");
const messageInput = document.getElementById("messageInput");
const formCancel = document.getElementById("formCancel");

const readBox = document.getElementById("readBox");
const readGift = document.getElementById("readGift");
const readMessage = document.getElementById("readMessage");
const readName = document.getElementById("readName");
const closeButton = document.getElementById("closeButton");

let tapX = 0;
let tapY = 0;
let giftCount = 0;
let placing = false;

function showGift(gift) {
    const image = document.createElement("img");
    image.src = gift.picture;
    image.className = "gift";
    image.style.left = gift.x + "%";
    image.style.top = gift.y + "%";

    image.addEventListener("click", function () {
        readGift.src = gift.picture;
        readMessage.textContent = gift.message;
        readName.textContent = "from " + gift.name;
        readBox.showModal();
    });

    tree.appendChild(image);

    giftCount = giftCount + 1;
    count.textContent = "gifts: " + giftCount;
}

notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
}, function (error) {
    console.error("Could not load gifts from Firebase:", error);
    window.alert("Could not load gifts. Please try again later.");
});

hangButton.addEventListener("click", function () {
    placing = true;
    tree.classList.add("placing");
    hint.hidden = false;
    hangButton.hidden = true;
    cancelButton.hidden = false;
});

function stopPlacing() {
    placing = false;
    tree.classList.remove("placing");
    hint.hidden = true;
    hangButton.hidden = false;
    cancelButton.hidden = true;
}

cancelButton.addEventListener("click", stopPlacing);

tree.addEventListener("click", function (event) {
    if (!placing) return;

    const box = tree.getBoundingClientRect();
    tapX = Math.round((event.clientX - box.left) / box.width * 100);
    tapY = Math.round((event.clientY - box.top) / box.height * 100);

    stopPlacing();
    writeBox.showModal();
});

form.addEventListener("submit", function (event) {
    event.preventDefault();
    const selectedGift = form.querySelector("input[name='gift']:checked");

    if (!selectedGift) {
        window.alert("Please choose a gift.");
        return;
    }

    notebook.push({
        name: nameInput.value.trim(),
        message: messageInput.value.trim(),
        picture: selectedGift.value,
        x: tapX,
        y: tapY
    }).then(function () {
        messageInput.value = "";
        writeBox.close();
    }, function (error) {
        console.error("Could not save your gift to Firebase:", error);
        window.alert("Could not send your gift. Please try again.");
    });
});

formCancel.addEventListener("click", function () {
    writeBox.close();
});

closeButton.addEventListener("click", function () {
    readBox.close();
});