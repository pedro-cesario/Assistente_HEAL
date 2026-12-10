const thread = document.getElementById('thread');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const secureInput = document.getElementById('secure-input');
const sendButton = document.getElementById('send-button');
const hint = document.getElementById('hint');
const composerContext = document.getElementById('composer-context');
const suggestTicket = document.getElementById('suggest-ticket');
const suggestReset = document.getElementById('suggest-reset');
const history = [];
let resetEnabled = false;
let flow = null;
let busy = false;

const ticketSteps = [
  {key:'nome', question:'Qual é o seu nome?', min:2, max:120},
  {key:'setor', question:'Em qual setor você trabalha?', min:2, max:100},
  {key:'email', question:'Qual é seu e-mail corporativo? Se não tiver, digite “pular”.', optional:true, max:150},
  {key:'ramal', question:'Qual é seu ramal? Se não tiver, digite “pular”.', optional:true, max:30},
  {key:'categoria', question:'Qual é a categoria do problema? Por exemplo: Sistema Tasy, Rede e Internet, Acessos e Senhas ou Outros.', min:2, max:80},
  {key:'titulo', question:'Em poucas palavras, qual é o problema?', min:5, max:180},
  {key:'descricao', question:'Conte com mais detalhes o que aconteceu.', min:10, max:4000},
  {key:'hostname', question:'Qual é o nome do computador? Se não souber, digite “pular”.', optional:true, max:100},
];

function scrollDown(){thread.scrollTop=thread.scrollHeight;}
function message(text,kind='assistant',record=false){
  const row=document.createElement('div');row.className='message '+kind;
  const bubble=document.createElement('span');bubble.className='bubble';bubble.textContent=text;
  row.append(bubble);thread.append(row);
  if(record)history.push({role:kind==='user'?'user':'assistant',content:text});
  scrollDown();return row;
}
function showTyping(){
  const row=message('Digitando','assistant');
  row.className='message assistant typing';
  return row;
}
function pause(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
async function say(text){
  const row=showTyping();
  await pause(550);
  row.remove();
  return message(text,'assistant');
}
async function withTyping(work){
  const row=showTyping();
  const started=Date.now();
  try{return await work();}
  finally{
    await pause(Math.max(0,550-(Date.now()-started)));
    row.remove();
  }
}
function setBusy(value){
  busy=value;sendButton.disabled=value;chatInput.disabled=value;secureInput.disabled=value;
}
function setInputMode(secret=false,placeholder='Escreva uma mensagem...'){
  chatInput.hidden=secret;chatInput.required=!secret;
  secureInput.hidden=!secret;secureInput.required=secret;
  secureInput.value='';chatInput.value='';
  const active=secret?secureInput:chatInput;active.placeholder=placeholder;active.focus();
}
function updateComposer(){
  composerContext.hidden=true;
  if(!flow){hint.textContent='O assistente fará as perguntas necessárias aqui no chat.';setInputMode();return;}
  hint.textContent='Digite “cancelar” para sair desta solicitação.';
  if(flow.kind==='reset'){
    if(flow.step==='cpf')setInputMode(false,'Digite seu CPF...');
    if(flow.step==='birth')setInputMode(false,'Data de nascimento (dd/mm/aaaa)...');
    if(flow.step==='password'){
      composerContext.textContent='Nova senha · os caracteres ficam ocultos';
      composerContext.hidden=false;
      setInputMode(true,'Digite sua nova senha...');
    }
    if(flow.step==='confirm'){
      composerContext.textContent='Confirme a nova senha · os caracteres ficam ocultos';
      composerContext.hidden=false;
      setInputMode(true,'Confirme sua nova senha...');
    }
    return;
  }
  const step=ticketSteps[flow.index];
  setInputMode(false,step?step.question:'Digite “confirmar” para abrir...');
}
async function post(url,payload){
  const response=await fetch(url,{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(payload),cache:'no-store'
  });
  const body=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(body.detail||'Não foi possível completar a operação.');
  return body;
}
async function startReset(){
  if(!resetEnabled){await say('O reset ficará disponível aqui quando o endereço HTTPS do chatbot estiver ativo.');return;}
  flow={kind:'reset',step:'cpf',cpf:'',token:'',password:''};
  await say('Claro, vamos cuidar disso. Digite seu CPF para começar.');
  updateComposer();
}
async function startTicket(){
  flow={kind:'ticket',index:0,data:{}};
  await say(`Claro! Vamos abrir um chamado. ${ticketSteps[0].question}`);
  updateComposer();
}
async function cancelFlow(){
  flow=null;updateComposer();await say('Tudo bem, solicitação cancelada. Como posso ajudar agora?');
}
function isSensitive(text){
  return /\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{11}\b|\b\d{2}\/\d{2}\/\d{4}\b|\bsenha\s*(?:atual|nova)?\s*(?:é|:|=)\s*\S+/i.test(text);
}
function validBirth(text){
  if(!/^\d{2}\/\d{2}\/\d{4}$/.test(text))return false;
  const [day,month,year]=text.split('/').map(Number);
  const date=new Date(year,month-1,day);
  return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day&&date<=new Date();
}
function validPassword(text){
  return text.length>=8&&/[A-Za-z]/.test(text)&&/\d/.test(text)&&/[^A-Za-z0-9]/.test(text);
}
async function handleReset(value){
  if(flow.step==='cpf'){
    const cpf=value.replace(/\D/g,'');
    if(cpf.length!==11){await say('O CPF precisa ter 11 dígitos. Pode conferir e digitar novamente?');return;}
    flow.cpf=cpf;message('CPF informado','user');
    flow.step='birth';await say('Obrigado. Agora, qual é sua data de nascimento? Use o formato dd/mm/aaaa.');
    updateComposer();return;
  }
  if(flow.step==='birth'){
    if(!validBirth(value)){await say('Essa data parece incorreta. Pode digitar novamente no formato dd/mm/aaaa?');return;}
    message('Data de nascimento informada','user');
    try{
      const result=await withTyping(()=>post('/api/reset/validate',{cpf:flow.cpf,birthDate:value}));
      flow.cpf='';flow.token=result.token;flow.step='password';
      message(`Pronto, confirmei seus dados para ${result.username||'seu usuário'}. Agora digite uma nova senha com pelo menos 8 caracteres, incluindo letra, número e símbolo.`);
      updateComposer();
    }catch(error){
      flow.cpf='';flow.step='cpf';
      message(`${error.message} Confira seus dados e digite o CPF novamente.`);
      updateComposer();
    }
    return;
  }
  if(flow.step==='password'){
    if(!validPassword(value)){await say('Sua nova senha precisa ter pelo menos 8 caracteres, incluindo letra, número e símbolo. Tente outra, por favor.');return;}
    flow.password=value;message('Nova senha informada','user');
    flow.step='confirm';await say('Certo. Digite a nova senha mais uma vez para confirmar.');
    updateComposer();return;
  }
  if(flow.step==='confirm'){
    if(value!==flow.password){
      flow.password='';flow.step='password';message('Confirmação informada','user');
      await say('As senhas não conferem. Vamos tentar de novo: digite uma nova senha.');
      updateComposer();return;
    }
    message('Confirmação informada','user');
    const token=flow.token;
    const password=flow.password;
    flow.password='';setInputMode();
    try{
      await withTyping(()=>post('/api/reset/save',{token,newPassword:password,confirmPassword:password}));
      message('Senha alterada com sucesso. Você já pode acessar novamente.');
    }catch(error){
      message(error.message);
    }finally{
      flow=null;updateComposer();
    }
  }
}
async function handleTicket(value){
  if(flow.index>=ticketSteps.length){
    if(!/^confirmar$/i.test(value)){
      await say('Para abrir o chamado, digite “confirmar”. Se preferir desistir, digite “cancelar”.');
      return;
    }
    message('Confirmar abertura','user');
    const data={...flow.data};
    flow=null;updateComposer();
    try{
      const result=await withTyping(()=>post('/api/tickets',data));
      message(`Pronto! Abri o chamado #${result.ticketId}. Guarde esse número para acompanhar.`);
    }catch(error){
      message(error.message);
    }
    return;
  }
  const step=ticketSteps[flow.index];
  const skipped=step.optional&&/^pular$/i.test(value);
  if(!skipped&&((step.min&&value.length<step.min)||value.length>step.max)){
    await say(`Pode responder com ${step.min||1} a ${step.max} caracteres? Se essa informação for opcional, digite “pular”.`);
    return;
  }
  if(step.key==='email'&&!skipped&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)){
    await say('Esse e-mail parece incompleto. Pode conferir? Se não tiver, digite “pular”.');return;
  }
  flow.data[step.key]=skipped?(step.key==='ramal'?'Não informado':''):value;
  message(skipped?'Pulado':value,'user');
  flow.index++;
  if(flow.index<ticketSteps.length){
    await say(ticketSteps[flow.index].question);
  }else{
    const data=flow.data;
    await say(`Só para conferir antes de abrir:\n\nNome: ${data.nome}\nSetor: ${data.setor}\nCategoria: ${data.categoria}\nAssunto: ${data.titulo}\nDescrição: ${data.descricao}\n\nDigite “confirmar” para abrir ou “cancelar” para desistir.`);
  }
  updateComposer();
}
async function handleGeneral(value){
  if(isSensitive(value)){
    message('Dado sensível omitido','user');
    await say('Para proteger seus dados, escolha “Reset de senha” e responda às perguntas aqui no chat.');
    return;
  }
  if(/\b(reset|redefinir|redefinição|trocar)\b.*\bsenha\b|\bsenha\b.*\b(reset|redefinir|redefinição|trocar)\b/i.test(value)){
    message(value,'user',true);await startReset();return;
  }
  if(/\b(abrir|criar|registrar|solicitar)\b.*\b(chamado|ticket)\b|\b(chamado|ticket)\b.*\b(abrir|criar|registrar)\b/i.test(value)){
    message(value,'user',true);await startTicket();return;
  }
  const previous=history.slice(-8);
  message(value,'user',true);
  try{
    const result=await withTyping(()=>post('/api/chat',{message:value,history:previous}));
    message(result.reply,'assistant',true);
    if(result.intent==='reset')await startReset();
    if(result.intent==='ticket')await startTicket();
  }catch(error){
    await say(error.message);
  }
}
chatForm.addEventListener('submit',async event=>{
  event.preventDefault();
  if(busy)return;
  const active=secureInput.hidden?chatInput:secureInput;
  const value=secureInput.hidden?active.value.trim():active.value;
  if(!value)return;
  active.value='';
  setBusy(true);
  try{
    if(flow&&/^cancelar$/i.test(value))await cancelFlow();
    else if(flow?.kind==='reset')await handleReset(value);
    else if(flow?.kind==='ticket')await handleTicket(value);
    else await handleGeneral(value);
  }finally{
    setBusy(false);
    (secureInput.hidden?chatInput:secureInput).focus();
  }
});
async function chooseSuggestion(kind){
  if(busy)return;
  setBusy(true);
  try{
    flow=null;
    updateComposer();
    const label=kind==='ticket'?'Abrir chamado':'Reset de senha';
    message(label,'user',true);
    if(kind==='ticket')await startTicket();
    else await startReset();
  }finally{
    setBusy(false);
    (secureInput.hidden?chatInput:secureInput).focus();
  }
}
suggestTicket.addEventListener('click',()=>chooseSuggestion('ticket'));
suggestReset.addEventListener('click',()=>chooseSuggestion('reset'));
chatInput.addEventListener('keydown',event=>{
  if(event.key==='Enter'&&!event.shiftKey){
    event.preventDefault();chatForm.requestSubmit();
  }
});
chatInput.addEventListener('input',()=>{
  chatInput.style.height='auto';
  chatInput.style.height=Math.min(chatInput.scrollHeight,130)+'px';
});
fetch('/api/config',{cache:'no-store'})
  .then(response=>response.json())
  .then(data=>{resetEnabled=Boolean(data.resetAvailable);})
  .catch(()=>{resetEnabled=false;});
