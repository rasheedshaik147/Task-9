const form=document.getElementById("taskForm");
const titleInput=document.getElementById("taskTitle");
const priorityInput=document.getElementById("priority");
const dateInput=document.getElementById("dueDate");
const list=document.getElementById("taskList");
const empty=document.getElementById("empty");
const search=document.getElementById("search");
const message=document.getElementById("message");
let tasks=readTasks();
let filter="all";

function readTasks(){
  try{
    const data=JSON.parse(localStorage.getItem("smartTasks")||"[]");
    return Array.isArray(data)?data:[];
  }catch(error){console.error("Could not load tasks",error);return [];}
}
function save(){localStorage.setItem("smartTasks",JSON.stringify(tasks));}
function updateStats(){
  const done=tasks.filter(t=>t.completed).length;
  document.getElementById("total").textContent=tasks.length;
  document.getElementById("completed").textContent=done;
  document.getElementById("remaining").textContent=tasks.length-done;
}
function render(){
  list.innerHTML="";
  const term=search.value.trim().toLowerCase();
  const shown=tasks.filter(t=>(filter==="all"||(filter==="active"&&!t.completed)||(filter==="completed"&&t.completed))&&t.title.toLowerCase().includes(term));
  empty.hidden=shown.length>0;
  empty.textContent=tasks.length===0?"No tasks yet. Add your first task above.":"No tasks match your search or filter.";
  shown.forEach(task=>{
    const row=document.createElement("article");row.className="task"+(task.completed?" done":"");
    const check=document.createElement("input");check.type="checkbox";check.checked=task.completed;check.setAttribute("aria-label","Mark task completed");
    check.addEventListener("change",()=>{task.completed=check.checked;save();render();});
    const main=document.createElement("div");main.className="task-main";
    const name=document.createElement("div");name.className="task-title";name.textContent=task.title;
    const meta=document.createElement("div");meta.className="meta";
    const tag=document.createElement("span");tag.className="tag "+task.priority;tag.textContent=task.priority+" priority";meta.appendChild(tag);
    if(task.dueDate){const due=document.createElement("span");due.textContent="Due: "+task.dueDate;meta.appendChild(due);}
    main.append(name,meta);
    const actions=document.createElement("div");actions.className="actions";
    const edit=document.createElement("button");edit.type="button";edit.textContent="Edit";edit.addEventListener("click",()=>editTask(task.id));
    const remove=document.createElement("button");remove.type="button";remove.textContent="Delete";remove.addEventListener("click",()=>deleteTask(task.id));
    actions.append(edit,remove);row.append(check,main,actions);list.appendChild(row);
  });
  updateStats();
}
form.addEventListener("submit",event=>{
  event.preventDefault();
  const title=titleInput.value.trim();
  if(!title){message.textContent="Please enter a task name.";return;}
  tasks.unshift({id:Date.now().toString()+Math.random().toString(16).slice(2),title,priority:priorityInput.value,dueDate:dateInput.value,completed:false});
  save();form.reset();priorityInput.value="Medium";message.textContent="Task added.";render();titleInput.focus();
});
function editTask(id){
  const task=tasks.find(t=>t.id===id);if(!task)return;
  const updated=window.prompt("Edit task name:",task.title);
  if(updated===null)return;
  if(!updated.trim()){window.alert("Task name cannot be empty.");return;}
  task.title=updated.trim();save();render();
}
function deleteTask(id){
  const task=tasks.find(t=>t.id===id);if(!task)return;
  if(!window.confirm('Delete "'+task.title+'"?'))return;
  tasks=tasks.filter(t=>t.id!==id);save();render();
}
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{
  filter=button.dataset.filter;
  document.querySelectorAll("[data-filter]").forEach(b=>b.classList.toggle("active",b===button));
  render();
}));
search.addEventListener("input",render);
render();
