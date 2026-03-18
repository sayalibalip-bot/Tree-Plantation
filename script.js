let data = JSON.parse(localStorage.getItem("plantData")) || [];
let groups = JSON.parse(localStorage.getItem("groups")) || [];

window.onload = function () {
  updateChatUI();
};

displayGroups();
displayData();

// SECTION
function showSection(id) {
  document.querySelectorAll(".section").forEach(s => s.style.display="none");
  document.getElementById(id).style.display="block";
}

// LOGIN
function login() {
  let user = document.getElementById("username").value;
  if(!user) return alert("Enter name");
  localStorage.setItem("user", user);
  document.getElementById("loginBox").style.display="none";
}

// GROUP
function createGroup() {
  let g = document.getElementById("groupName").value;
  if(!g) return;
  groups.push(g);
  localStorage.setItem("groups", JSON.stringify(groups));
  displayGroups();
}

// JOIN GROUP
function joinGroup(g) {
  sessionStorage.setItem("joinedGroup", g);

  alert("Joined " + g);

  displayData();
  loadChat();
  updateChatUI();
}

// DISPLAY GROUP
function displayGroups() {
  let list = document.getElementById("groupList");
  let select = document.getElementById("groupSelect");
  let vote = document.getElementById("voteGroup");

  list.innerHTML="";
  select.innerHTML="<option>Select</option>";
  vote.innerHTML="<option>Select</option>";

  groups.forEach(g=>{
    list.innerHTML+=`<li>${g} <button onclick="joinGroup('${g}')">Join</button></li>`;
    select.innerHTML+=`<option>${g}</option>`;
    vote.innerHTML+=`<option>${g}</option>`;
  });
}

// ADD
function addData() {
  let name=nameInput.value;
  let area=areaInput.value;
  let trees=treesInput.value;
  let group=groupSelect.value;
  let file=photo.files[0];

  if(!name||!area||!trees||!group) return alert("Fill all");

  let img=file?URL.createObjectURL(file):"";

  data.push({name,area,trees:Number(trees),group,photo:img});
  localStorage.setItem("plantData", JSON.stringify(data));

  displayData();
}

// DISPLAY DATA
function displayData() {
  let table=document.getElementById("tableData");
  table.innerHTML="";
  let joined=sessionStorage.getItem("joinedGroup");

  data.forEach((d,i)=>{
    if(joined && d.group!==joined) return;

    table.innerHTML+=`
    <tr onclick="updateMap('${d.area}')">
      <td>${d.name}</td>
      <td>${d.area}</td>
      <td>${d.trees}</td>
      <td>${d.group}</td>
      <td>${d.photo?`<img src="${d.photo}" width="50" onclick="openPhoto('${d.photo}')">`:""}</td>
      <td>${motivation(d.trees)}</td>
      <td><button onclick="deleteData(${i});event.stopPropagation()">❌</button></td>
    </tr>`;
  });

  showMembers();
  stats();
  chart();
  loadChat();
  updateChatUI();
}

// MEMBERS
function showMembers() {
  let joined=sessionStorage.getItem("joinedGroup");
  let title=document.getElementById("groupMembersTitle");
  let list=document.getElementById("groupMembersList");

  if(!joined){title.innerHTML="";list.innerHTML="";return;}

  title.innerHTML="Members of "+joined;
  list.innerHTML="";

  data.forEach(d=>{
    if(d.group===joined){
      list.innerHTML+=`<li>${d.name}</li>`;
    }
  });
}

// DELETE
function deleteData(i){
  data.splice(i,1);
  localStorage.setItem("plantData", JSON.stringify(data));
  displayData();
}

// STATS
function stats(){
  let total=data.reduce((s,d)=>s+d.trees,0);
  document.getElementById("stats").innerHTML="Total Trees: "+total;
}

// CHART
function chart(){
  let gData={};
  data.forEach(d=>{
    gData[d.group]=(gData[d.group]||0)+d.trees;
  });

  new Chart(document.getElementById("chart"),{
    type:"bar",
    data:{
      labels:Object.keys(gData),
      datasets:[{data:Object.values(gData)}]
    }
  });
}


// POPUP
function openPhoto(src){
  photoPopup.style.display="block";
  popupImg.src=src;
}
function closePhoto(){
  photoPopup.style.display="none";
}

// CHAT UI
function updateChatUI() {
  let group = sessionStorage.getItem("joinedGroup");
  let chatBox = document.getElementById("chatBox");
  let title = document.getElementById("chatTitle");

  if (!group) {
    chatBox.style.display = "block"; // 👉 box रहेगा
    title.innerHTML = "💬 Join a group to chat";
  } else {
    chatBox.style.display = "block";
    title.innerHTML = "💬 " + group + " Chat";
  }
}

// CHAT SEND
function sendMessage(){
  let msg=chatInput.value;
  let user=localStorage.getItem("user");
  let group=sessionStorage.getItem("joinedGroup");

  if(!group) return alert("Join group first");
  if(!msg||!user) return;

  let chats=JSON.parse(localStorage.getItem("chats"))||{};
  if(!chats[group]) chats[group]=[];

  chats[group].push(user+": "+msg);
  localStorage.setItem("chats",JSON.stringify(chats));

  chatInput.value="";
  loadChat();
}

// CHAT LOAD
function loadChat(){
  let group=sessionStorage.getItem("joinedGroup");
  let chats=JSON.parse(localStorage.getItem("chats"))||{};
  chatMessages.innerHTML="";

  if(!group){
    chatMessages.innerHTML="Join group to see chat";
    return;
  }

  if(!chats[group]) return;

  chats[group].forEach(m=>{
    chatMessages.innerHTML+=`<div>${m}</div>`;
  });
}

// MAP
function updateMap(area){
  mapFrame.src=`https://maps.google.com/maps?q=${area}&output=embed`;
}

// MOTIVATION
function motivation(t){
  if(t>50) return "🔥 Amazing";
  if(t>20) return "🌱 Great";
  return "👍 Good";
}