const cases=[
 ['Agente no WhatsApp','O agente tira dúvidas e passa a conversa para você quando o cliente pede.','Pergunta do cliente',['Tem horário na sexta?','Quanto custa o corte?','Quero falar com alguém.'],['Qual serviço você quer agendar? Posso consultar a agenda.','O corte custa R$ 60. Quer ver os horários livres?','Claro! Vou chamar a equipe do salão para continuar por aqui.'],'Resposta simulada','responder dúvidas e organizar horários pelo WhatsApp'],
 ['Página de orçamento','A página reúne os dados que o vendedor precisa para começar uma cotação.','Peça',['Pastilha de freio','Filtro de óleo','Kit de embreagem'],null,'Pedido para o vendedor','receber pedidos de orçamento com os dados completos'],
 ['Catálogo da loja','O cliente escolhe o produto e a variação antes de falar com a loja.','Produto',['Camiseta de algodão','Blusa de linho','Camisa jeans'],null,'Pedido para a loja','mostrar meus produtos e receber pedidos pelo WhatsApp'],
 ['Lembrete de horário','O cliente escolhe se quer receber avisos. Sua equipe acompanha as confirmações.','Horário do banho',['Sexta às 10h','Sexta às 15h','Sábado às 9h'],null,'Prévia do lembrete','enviar lembretes de horário aos clientes que pedirem'],
 ['Pedido na planilha','A automação separa os itens da conversa. Sua equipe confere os dados antes de salvar.','Mensagem recebida',['Quero 12 caixas de luvas','Preciso de 30 rolos de fita','Pode separar 8 pacotes de etiquetas?'],['12 caixas · Luvas','30 rolos · Fita','8 pacotes · Etiquetas'],'Linha para revisão','organizar os pedidos do WhatsApp em uma planilha'],
 ['Painel de propostas','Veja quais orçamentos ainda precisam de uma ligação ou mensagem.','Período',['Esta semana','Semana anterior'],null,'Propostas por etapa','acompanhar propostas e saber quem aguarda retorno']
]
const $=s=>document.querySelector(s)
const menuButton=$('#menu'), nav=$('#nav'),brief=$('#need')
function menu(open){
 nav.classList.toggle('visible',open)
 menuButton.setAttribute('aria-expanded',String(open))
}
menuButton.onclick=()=>menu(!nav.classList.contains('visible'))
document.addEventListener('click',e=>{if(!menuButton.contains(e.target))menu(false)})
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!menuButton.contains(e.target))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('visible')){menu(false);menuButton.focus()}
})
menuButton.hidden=false
nav.classList.add('ready')
let current=0
$('#choose').onclick=()=>{
 if(!brief.value.trim()||brief.value===brief.dataset.last){
 brief.value='Quero '+cases[current][6]+'.'
 brief.dataset.last=brief.value
 }
 requestAnimationFrame(()=>brief.focus({preventScroll:true}))
}
const buttons=document.querySelectorAll('[data-case]')
function add(parent,tag,text){
 const el=document.createElement(tag)
 if(text!=null)el.textContent=text
 parent.append(el)
 return el
}
function example(i,interactive=false){
 current=i
 const [name,intro,label,values,answers,caption]=cases[i]
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 $('#step').textContent='0'+(i+1)+' / 06'
 const demo=$('#demo')
 demo.replaceChildren()
 const title=add(demo,'h3',name)
 title.tabIndex=-1
 add(demo,'p',intro)
 const pick=add(add(demo,'label',label),'select')
 pick.id='pick'
 for(const v of values)add(pick,'option',v)
 let edit
 if(i===1){
  edit=add(add(demo,'label','Modelo, ano e motor'),'input')
  edit.value='Onix 2020, 1.0'
 }else if(i===2||i===3){
  edit=add(add(demo,'label',i===2?'Tamanho':'Nome do pet'),'input')
  edit.value=i===2?'M':'Mel'
 }
 if(edit){edit.maxLength=55;edit.id='edit'}
 add(demo,'small',caption)
 const out=add(demo,'div')
 out.id='out'
 out.setAttribute('aria-live','polite')
 function update(){
  const n=pick.selectedIndex, val=pick.value, info=edit?.value.trim()||'a confirmar'
  if(i===5){
   const counts=n?[4,8,3]:[7,5,6]
   out.replaceChildren()
   const chart=add(out,'div')
   chart.id='chart'
   ;['Aguardam retorno','Em negociação','Fechadas'].forEach((stage,j)=>{
    const row=add(chart,'div',stage+' · '+counts[j])
    const bar=add(row,'meter')
    bar.max=10;bar.value=counts[j];bar.setAttribute('aria-label',stage)
   })
  }else{
   out.textContent=answers?answers[n]:i===1?'Gostaria de cotar '+val.toLowerCase()+'. Veículo: '+info+'. Vocês têm em estoque?':i===2?'Gostei desta peça: '+val.toLowerCase()+', tamanho '+info+'. Ainda está disponível?':'Banho'+(info==='a confirmar'?'':' de '+info)+' marcado para '+val.toLowerCase()+'. Podemos confirmar?'
  }
 }
 pick.onchange=update
 if(edit)edit.oninput=update
 update()
 if(interactive){
  title.focus({preventScroll:true})
  $('#sim').scrollIntoView({block:'nearest'})
 }
}
buttons.forEach((button,i)=>button.onclick=()=>example(i,true))
example(0)
$('.options').hidden=false
$('#sim').hidden=false
$('#fallback').hidden=true
// Orçamento ilustrativo sem gravar valores nem consultar serviços externos.
const area=$('#area'),rate=$('#rate'),quote=$('#quote')
function calculate(){
 quote.textContent=area.validity.valid&&rate.validity.valid
 ? 'Estimativa de mão de obra: '+(area.valueAsNumber*rate.valueAsNumber).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
 : 'Informe uma área e um preço positivos dentro dos limites indicados.'
}
area.oninput=rate.oninput=calculate
calculate()
$('#calculator').hidden=false
