(function(){
'use strict';
const TOTAL=QUESTIONS.length,tracked=new Set();
const t=key=>window.i18n?window.i18n.t(key):key;
function track(stage){if(tracked.has(stage))return;tracked.add(stage);if(typeof window.gtag==='function')window.gtag('event',`mbti_love_${stage}`,{event_category:'relationship_preference_reflection'})}
class PreferenceReflection{
  constructor(){this.index=0;this.answers=[];this.known='';this.partner=['','','',''];this.scores={E:0,I:0,S:0,N:0,T:0,F:0,J:0,P:0};this.first={};this.locked=false;this.bind();Promise.resolve(window.i18n.ready).finally(()=>{document.getElementById('app-loader')?.remove();this.syncRoutes();track('view')})}
  bind(){
    document.getElementById('btn-start').addEventListener('click',()=>this.start());
    document.getElementById('btn-retry').addEventListener('click',()=>this.retry());
    document.getElementById('share-page').addEventListener('click',()=>this.share());
    const nextAction=document.getElementById('next-action');
    if(nextAction){
      nextAction.addEventListener('click',()=>{
        track('next_click');
        if(typeof window.gtag==='function'){
          window.gtag('event','content_cta_click',{
            link_id:'mbti_love_deck_cta',
            link_text:(nextAction.textContent||'').trim().slice(0,40),
            target_url:nextAction.href||'',
            source_page:'mbti_love_result'
          });
        }
      });
    }
    document.querySelectorAll('[data-related-slug]').forEach(link=>{
      link.addEventListener('click',()=>{
        track('related_click');
        if(typeof window.gtag==='function'){
          window.gtag('event','content_cta_click',{
            link_id:'mbti_love_related_'+(link.dataset.relatedSlug||'companion'),
            link_text:(link.textContent||'').trim().slice(0,40),
            target_url:link.href||'',
            source_page:'mbti_love_result'
          });
        }
      });
    });
    const known=['','','',''],go=document.getElementById('know-go'),panel=document.getElementById('know-panel'),know=document.getElementById('know-btn');
    know.addEventListener('click',()=>{panel.hidden=!panel.hidden;know.setAttribute('aria-expanded',String(!panel.hidden))});
    this.letters('know-letters',known,()=>{go.disabled=known.includes('')});
    go.addEventListener('click',()=>{track('known_type');this.known=known.join('');this.openResult()});
    document.getElementById('back-btn').addEventListener('click',()=>{if(!this.locked)history.back()});
    // Each question is one history entry, so the phone's back button goes to the previous one.
    window.addEventListener('popstate',event=>{const step=event.state&&event.state.step;if(step==='result'&&(this.known||this.answers.length===TOTAL)){this.show('result-screen');return}if(typeof step==='number'&&this.answers.length>=step){this.known='';this.index=step;this.show('question-screen');this.renderQuestion();return}this.show('intro-screen')});
    document.getElementById('save-card').addEventListener('click',()=>this.save());
    document.getElementById('card-close').addEventListener('click',()=>document.getElementById('card-dialog').close());
    this.bindTheme();
    this.bindLanguage();
  }
  bindTheme(){const button=document.getElementById('theme-toggle');document.documentElement.dataset.theme=localStorage.getItem('mbti-love-theme')==='dark'?'dark':'light';const update=()=>button.textContent=document.documentElement.dataset.theme==='light'?'☀':'☾';update();button.addEventListener('click',()=>{const light=document.documentElement.dataset.theme!=='light';document.documentElement.dataset.theme=light?'light':'dark';localStorage.setItem('mbti-love-theme',light?'light':'dark');update()})}
  bindLanguage(){const toggle=document.getElementById('lang-toggle'),menu=document.getElementById('lang-menu');toggle.addEventListener('click',()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))});menu.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',async()=>{await window.i18n.setLanguage(button.dataset.lang);menu.hidden=true;toggle.setAttribute('aria-expanded','false');this.syncRoutes();if(document.getElementById('question-screen').classList.contains('active'))this.renderQuestion();if(document.getElementById('result-screen').classList.contains('active'))this.renderResult()}));document.addEventListener('click',event=>{if(!event.target.closest('.language-selector')){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}})}
  lang(){return window.i18n.getCurrentLanguage()}
  syncRoutes(){const lang=this.lang();document.getElementById('next-action').href=`/mbti-love/deck.html?lang=${lang}&source=mbti_love_result`;document.querySelectorAll('[data-related-slug]').forEach(link=>{link.href=`/${link.dataset.relatedSlug}/?lang=${lang}&source=mbti_love_related`})}
  show(id){document.querySelectorAll('.screen').forEach(screen=>screen.classList.toggle('active',screen.id===id));window.scrollTo(0,0)}
  reset(){this.index=0;this.answers=[];this.known='';this.tally()}
  // The published rule: one point per answer; a tie goes to the first answer on that axis.
  tally(){for(const key of Object.keys(this.scores))this.scores[key]=0;this.first={};this.answers.forEach(option=>{this.scores[option.val]+=1;if(!this.first[option.dim])this.first[option.dim]=option.val})}
  start(){this.reset();track('start');history.pushState({step:0},'');this.show('question-screen');this.renderQuestion()}
  renderQuestion(){const question=QUESTIONS[this.index];document.getElementById('progress-text').textContent=`${this.index+1} / ${TOTAL}`;document.getElementById('progress-fill').style.width=`${((this.index+1)/TOTAL)*100}%`;document.getElementById('q-text').textContent=t(`questions.${question.textKey}`);const options=document.getElementById('q-options');options.replaceChildren();question.options.forEach(option=>{const button=document.createElement('button');button.type='button';button.className=this.answers[this.index]===option?'option selected':'option';button.textContent=t(`questions.${option.textKey}`);button.addEventListener('click',()=>this.answer(option));options.append(button)})}
  answer(option){if(this.locked)return;this.locked=true;document.querySelectorAll('.option').forEach(button=>button.disabled=true);this.answers[this.index]=option;this.index+=1;if(this.index===6)track('progress');setTimeout(()=>{this.locked=false;if(this.index<TOTAL){history.pushState({step:this.index},'');this.renderQuestion()}else this.finish()},120)}
  result(){if(this.known)return this.known;this.tally();return AXES.map(axis=>{const[left,right]=axis;return this.scores[left]===this.scores[right]?this.first[axis]:(this.scores[left]>this.scores[right]?left:right)}).join('')}
  finish(){this.openResult();track('complete')}
  openResult(){this.partner=['','','',''];history.pushState({step:'result'},'');this.renderResult();this.show('result-screen')}
  style(){const code=this.result();return code[1]+code[2]}
  row(mark,title,body,className=''){const item=document.createElement('div');item.className=`axis-item ${className}`.trim();const badge=document.createElement('b');badge.textContent=mark;const copy=document.createElement('div');if(title){const strong=document.createElement('strong');strong.textContent=title;copy.append(strong)}const p=document.createElement('p');p.textContent=body;copy.append(p);item.append(badge,copy);return item}
  letters(id,picked,changed){document.getElementById(id).replaceChildren(...AXES.map((axis,i)=>{const pair=document.createElement('div');pair.className='letter-pair';[...axis].forEach(letter=>{const button=document.createElement('button');button.type='button';button.textContent=letter;button.setAttribute('aria-pressed',String(picked[i]===letter));button.addEventListener('click',()=>{picked[i]=letter;pair.querySelectorAll('button').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));changed()});pair.append(button)});return pair}))}
  renderResult(){const code=this.result(),style=this.style();document.getElementById('r-type').textContent=code;document.getElementById('style-picture').innerHTML=window.LOVE_SCENES[style];document.getElementById('style-name').textContent=t(`v2.styles.${style}.name`);document.getElementById('style-text').textContent=t(`v2.styles.${style}.text`);document.getElementById('axis-list').replaceChildren(...[...code].map(letter=>this.row(letter,t(`axis.${letter}.title`),t(`v2.letter.${letter}`))));document.getElementById('share-status').textContent='';this.letters('pair-letters',this.partner,()=>this.renderPair());this.renderPair();this.syncRoutes()}
  renderPair(){const box=document.getElementById('pair-result');box.replaceChildren();if(this.partner.includes(''))return;track('pair');const mine=this.result();const score=document.createElement('p');score.className='pair-score';score.textContent=t('v2.score').replace('{n}',AXES.filter((axis,i)=>mine[i]===this.partner[i]).length);const list=document.createElement('div');list.className='axis-list';list.append(...AXES.map((axis,i)=>mine[i]===this.partner[i]?this.row(mine[i],'',t(`v2.same.${axis}`),'same'):this.row(`${mine[i]}·${this.partner[i]}`,'',t(`v2.differ.${axis}`),'differ')));box.append(score,list)}
  lines(ctx,text,width){const parts=/[\u3040-\u30ff\u4e00-\u9fff]/.test(text)?[...text]:text.split(/(?<= )/),out=[''];parts.forEach(part=>{const next=out[out.length-1]+part;if(ctx.measureText(next.trimEnd()).width>width&&out[out.length-1])out.push(part);else out[out.length-1]=next});return out.map(line=>line.trim())}
  async save(){try{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),style=this.style();x.fillStyle='#FBE3E7';x.fillRect(0,0,1080,1350);for(let i=-2;i<30;i+=1){x.fillStyle=i%2?'#2C5FA8':'#C2183F';[0,1322].forEach(y=>{x.beginPath();x.moveTo(i*44+14,y);x.lineTo(i*44+38,y);x.lineTo(i*44+24,y+28);x.lineTo(i*44,y+28);x.fill()})}
    x.fillStyle='#fff';x.fillRect(60,80,960,1190);const image=new Image();image.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(window.LOVE_SCENES[style])}`;await image.decode();x.drawImage(image,84,104,912,479);
    x.fillStyle='#A81236';x.font='700 34px system-ui, sans-serif';x.fillText(`${t('v2.title')} · ${this.result()}`,104,664,870);x.fillStyle='#3B0F1F';x.font='800 72px "Gowun Batang", Georgia, "Noto Serif", serif';let y=760;this.lines(x,t(`v2.styles.${style}.name`),870).slice(0,2).forEach(line=>{x.fillText(line,104,y);y+=84});
    x.fillStyle='#54283A';x.font='600 37px system-ui, sans-serif';y+=4;this.lines(x,t(`v2.styles.${style}.text`),870).slice(0,4).forEach(line=>{x.fillText(line,104,y);y+=52});x.font='400 31px system-ui, sans-serif';y+=22;this.lines(x,t(`v2.letter.${this.result()[0]}`),870).slice(0,4).forEach(line=>{if(y<1180){x.fillText(line,104,y);y+=46}});
    x.fillStyle='#A81236';x.font='700 34px system-ui, sans-serif';x.fillText('dopabrain.com/mbti-love',104,1236);const url=c.toDataURL('image/png');track('card');
    if(!matchMedia('(pointer: coarse)').matches){const a=document.createElement('a');a.href=url;a.download='mbti-love-style.png';a.click();return}const shown=document.getElementById('card-image');shown.src=url;shown.alt=t(`v2.styles.${style}.name`);document.getElementById('card-dialog').showModal()}catch(error){console.warn('card',error)}}
  async share(){const data={title:document.title,text:t('share.text'),url:'https://dopabrain.com/mbti-love/'};let success=false;const copy=async()=>{await navigator.clipboard.writeText(`${data.text} ${data.url}`);return true},native=async()=>{await navigator.share(data);return true};const ways=matchMedia('(pointer: coarse)').matches?[native,copy]:[copy,native];for(const way of ways){try{success=await way();break}catch(error){if(error&&error.name==='AbortError')return}}document.getElementById('share-status').textContent=success?t('share.success'):t('share.failure');if(success)track('share')}
  retry(){this.reset();this.show('intro-screen')}
}
window.mbtiLoveApp=new PreferenceReflection();
})();
