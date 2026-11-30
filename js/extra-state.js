/* Extra saved data for the healing features: self-care, gratitude jar, inner weather, sealed letters. */
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const X={care:ls.get('hp_care',{d:'',done:[]}),thanks:ls.get('hp_thanks',[]),weather:ls.get('hp_weather',[]),letters:ls.get('hp_letters',[]),sk:ls.get('hp_sk',{}),before:ls.get('hp_before',[]),thoughts:ls.get('hp_thoughts',[]),music:ls.get('hp_music',[])};
const saveX=()=>{ls.set('hp_care',X.care);ls.set('hp_thanks',X.thanks);ls.set('hp_weather',X.weather);ls.set('hp_letters',X.letters);ls.set('hp_sk',X.sk);ls.set('hp_before',X.before);ls.set('hp_thoughts',X.thoughts);ls.set('hp_music',X.music);typeof syncSoon==='function'&&syncSoon()};
