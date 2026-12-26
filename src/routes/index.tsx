import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowDownToLine, ArrowRight, AudioLines, Crosshair, Expand, Gamepad2, Headphones, MapPin, Menu, Monitor, Pause, Play, Shield, Swords, Users, Volume2, X } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { scenes } from '@/lib/scenes';
import { gameConfig, officialUrl, validProfile } from '@/lib/game-content';
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'NOVA LIMA UNDERGROUND | A cidade é seu campo de batalha' },
    { name: 'description', content: 'Conheça NOVA LIMA UNDERGROUND, um projeto de FPS urbano com cenários de Nova Lima, MG. Explore os mapas, modos de combate e gameplay.' },
    { property: 'og:title', content: 'NOVA LIMA UNDERGROUND' },
    { property: 'og:description', content: 'A cidade é seu campo de batalha. Conheça o projeto de FPS urbano de Nova Lima.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }), component: Home,
});
const navigation = [['Início', 'inicio'], ['Modos de jogo', 'modos'], ['Mapas', 'mapas'], ['Galeria', 'galeria'], ['Download', 'download'], ['Comunidade', 'comunidade']];
const modes = [
  { title: 'MULTIPLAYER', text: 'Entre em partidas contra outros jogadores, forme sua equipe e dispute combates intensos pelas ruas de Nova Lima.', image: 15, icon: Users },
  { title: 'COMBATE URBANO', text: 'Explore os ambientes urbanos, utilize os cenários da cidade e participe de confrontos em diferentes regiões.', image: 3, icon: Swords },
  { title: 'TREINAMENTO', text: 'Aprimore sua mira, conheça os mapas e pratique suas habilidades contra bots.', image: 13, icon: Crosshair },
];
const maps = [
  { title: 'COMBATE MATRIZ', text: 'A igreja, a praça e seus arredores. O coração da cidade vira cenário de combate.', image: 2, type: 'CENTRO HISTÓRICO' },
  { title: 'COMBATE PRAÇA', text: 'Jardins, árvores e áreas abertas. Explore cada perspectiva do ambiente.', image: 8, type: 'ÁREA ABERTA' },
  { title: 'COMBATE RUA', text: 'Ruas e comércios locais. Cada esquina traz uma nova linha de visão.', image: 16, type: 'ZONA URBANA' },
];
function Brand({ large = false }: { large?: boolean }) { return <a className={`brand ${large ? 'brand-large' : ''}`} href="#inicio" aria-label="NOVA LIMA UNDERGROUND — início"><span className="brand-symbol">N<span>U</span></span><span>NOVA LIMA<strong>UNDERGROUND</strong></span></a>; }
function Eyebrow({ children }: { children: React.ReactNode }) { return <p className="eyebrow"><span />{children}</p>; }
function GoogleMark() { return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>; }
function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ready, setReady] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [profileName, setProfileName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [detail, setDetail] = useState<{ title: string; text: string; image?: string; video?: string } | null>(null);
  const [tab, setTab] = useState<'imagens' | 'videos'>('imagens');
  const [musicOn, setMusicOn] = useState(false);
  const [volume, setVolume] = useState(30);
  const [musicMessage, setMusicMessage] = useState(false);
  const [videoOn, setVideoOn] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    setReady(true);
    const scroll = () => setScrolled(window.scrollY > 35);
    window.addEventListener('scroll', scroll, { passive: true });
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); } }), { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setVideoOn(false);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setUser(session?.user ?? null); if (session?.user) setAuthMessage(''); });
    void supabase.auth.getUser().then(({ data }) => setUser(data.user));
    return () => { window.removeEventListener('scroll', scroll); observer.disconnect(); subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!user) return;
    void supabase.from('profiles').select('display_name, avatar_url').eq('id', user.id).maybeSingle().then(({ data }) => { if (data) { setProfileName(data.display_name); setAvatar(data.avatar_url); } });
  }, [user]);
  useEffect(() => { if (audioRef.current) audioRef.current.volume = volume / 100; }, [volume]);
  useEffect(() => { if (videoOn) void videoRef.current?.play().catch(() => setVideoOn(false)); else videoRef.current?.pause(); }, [videoOn]);
  const login = async (provider: 'google' | 'apple') => {
    if (provider === 'apple' && !gameConfig.appleEnabled) { setAuthMessage('O acesso Apple aguarda a configuração oficial do desenvolvedor. O acesso Google já está disponível.'); return; }
    setBusy(true); setAuthMessage('');
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) setAuthMessage('Não foi possível concluir o acesso. Tente novamente.'); }
    catch { setAuthMessage('Não foi possível conectar. Verifique sua conexão e tente novamente.'); }
    finally { setBusy(false); }
  };
  const saveProfile = async () => {
    if (!user || !validProfile(profileName, avatar)) { setAuthMessage('Informe um nome de até 40 caracteres e um endereço HTTPS válido para o avatar, ou deixe-o vazio.'); return; }
    setBusy(true);
    const { error } = await supabase.from('profiles').update({ display_name: profileName.trim(), avatar_url: avatar }).eq('id', user.id);
    setAuthMessage(error ? 'Não foi possível salvar seu perfil. Tente novamente.' : 'Perfil atualizado.'); setBusy(false);
  };
  const toggleMusic = async () => {
    if (!officialUrl(gameConfig.musicUrl)) { setMusicMessage(!musicMessage); return; }
    if (!audioRef.current) return;
    if (musicOn) audioRef.current.pause(); else { try { await audioRef.current.play(); } catch { setMusicMessage(true); return; } }
    setMusicOn(!musicOn);
  };
  return <div className="game-site" data-testid={ready ? 'site-ready' : 'site-loading'}>
    <header className={`site-header ${scrolled ? 'scrolled' : ''}`}><div className="header-inner"><Brand /><nav aria-label="Menu principal" className={menuOpen ? 'nav-open' : ''}>{navigation.map(([name, id]) => <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>{name}</a>)}</nav><button className="login-button" onClick={() => { setLoginOpen(true); setAuthMessage(''); }}><Users size={15}/><span>{user ? 'MEU PERFIL' : 'ENTRAR'}</span></button><button className="menu-button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button></div></header>
    <main>
      <section id="inicio" className="hero">
        <img className="hero-image" src={scenes[2]?.url} alt="Cenário original de combate na Praça da Matriz de Nova Lima" fetchPriority="high" />
        {/* Original-image cinematic loop is supplied separately; never presented as recorded gameplay. */}
        <video ref={videoRef} className="hero-video" muted loop playsInline autoPlay={videoOn} preload="none" aria-label="Movimento cinematográfico sobre o cenário original" poster={scenes[2]?.url} src="" />
        <div className="hero-shade"/><div className="hero-grid"/><div className="particles" aria-hidden="true"><i/><i/><i/><i/><i/></div>
        <div className="hero-content container"><Eyebrow>FPS URBANO · NOVA LIMA, MG</Eyebrow><h1><span>NOVA LIMA</span><strong>UNDERGROUND</strong></h1><p className="hero-copy">A cidade é seu campo de batalha.<br/>Entre na ação e domine as ruas de Nova Lima.</p><div className="hero-buttons"><a href="#download" className="button button-primary"><ArrowDownToLine size={19}/> BAIXAR O JOGO <ArrowRight size={17}/></a><a href="#modos" className="button button-outline"><Play size={15}/> JOGAR AGORA</a></div><p className="availability"><span/> EM DESENVOLVIMENTO <b>·</b> DOWNLOAD EM BREVE</p></div>
        <div className="hero-bottom container"><a href="#modos" className="discover"><span>EXPLORE O UNDERGROUND</span><ArrowDown size={17}/></a><div className="hero-location"><MapPin size={15}/><span>NOVA LIMA, MINAS GERAIS<br/><b>UM CENÁRIO REAL. UMA NOVA EXPERIÊNCIA.</b></span></div><button className="video-toggle" onClick={() => setVideoOn(!videoOn)} aria-label={videoOn ? 'Pausar animação de fundo' : 'Reproduzir animação de fundo'}>{videoOn ? <Pause size={14}/> : <Play size={14}/>}</button></div>
      </section>
      <div className="feature-strip"><div><Crosshair/><span>COMBATE EM PRIMEIRA PESSOA</span></div><div><MapPin/><span>CENÁRIOS DE NOVA LIMA</span></div><div><Users/><span>PROPOSTA MULTIPLAYER</span></div><div><Shield/><span>TREINE CONTRA BOTS</span></div></div>
      <section id="modos" className="section container reveal"><div className="section-heading"><div><Eyebrow>SEU ESTILO. SUA ESTRATÉGIA.</Eyebrow><h2>ESCOLHA SEU<br/><span>MODO DE COMBATE</span></h2></div><p>Das primeiras miras aos confrontos em equipe.<br/>Encontre seu lugar nas ruas de Nova Lima.</p></div><div className="modes-grid">{modes.map((mode, i) => <article className="mode-card" key={mode.title}><div className="card-image"><img src={scenes[mode.image]?.url} alt={`Cenário original — ${mode.title}`} loading="lazy"/><span className="development">EM DESENVOLVIMENTO</span><span className="card-number">0{i + 1}</span></div><div className="mode-body"><mode.icon className="mode-icon" size={23}/><h3>{mode.title}</h3><p>{mode.text}</p><button className="text-button" onClick={() => setDetail({ title: mode.title, text: `${mode.text} Este modo está em desenvolvimento. A disponibilidade será confirmada pelo projeto.`, image: scenes[mode.image]?.url ?? '' })}>CONHECER O MODO <ArrowRight size={16}/></button></div></article>)}</div></section>
      <section id="mapas" className="maps-section section reveal"><div className="container"><div className="section-heading"><div><Eyebrow>A CIDADE FAZ PARTE DO JOGO</Eyebrow><h2>RUAS REAIS.<br/><span>COMBATES INTENSOS.</span></h2></div><p>Nova Lima, MG. Cenários reconhecíveis,<br/>novas perspectivas em cada esquina.</p></div><div className="map-grid">{maps.map((map, i) => <button className="map-card" key={map.title} onClick={() => setDetail({ title: map.title, text: map.text, image: scenes[map.image]?.url ?? '' })}><img src={scenes[map.image]?.url} alt={`Ampliar ${map.title}`} loading="lazy"/><div className="map-shade"/><div className="map-top"><span>MAPA 0{i + 1}</span><Expand size={18}/></div><div className="map-caption"><span><MapPin size={12}/>{map.type}</span><h3>{map.title}</h3><p>{map.text}</p></div></button>)}</div><p className="map-note"><MapPin size={13}/> CENÁRIOS ORIGINAIS DO PROJETO · NOVA LIMA, MINAS GERAIS</p></div></section>
      <section id="galeria" className="section container reveal"><div className="section-heading"><div><Eyebrow>DENTRO DA AÇÃO</Eyebrow><h2>CONHEÇA<br/><span>NOVA LIMA UNDERGROUND</span></h2></div><div className="gallery-tabs" role="group" aria-label="Tipo de galeria"><button className={tab === 'imagens' ? 'active' : ''} onClick={() => setTab('imagens')}>IMAGENS</button><button className={tab === 'videos' ? 'active' : ''} onClick={() => setTab('videos')}><Play size={13}/> GAMEPLAY</button></div></div>{tab === 'imagens' ? <div className="gallery-grid">{[0, 16, 4, 10, 14, 5].map((n, i) => <button key={n} className={`gallery-item gallery-${i}`} aria-label={`Ampliar imagem ${i + 1}`} onClick={() => setDetail({ title: scenes[n]?.label ?? 'Cenário original', text: 'Imagem original do NOVA LIMA UNDERGROUND.', image: scenes[n]?.url ?? '' })}><img src={scenes[n]?.url} alt={scenes[n]?.label} loading="lazy"/><span><Expand size={18}/></span><b>{scenes[n]?.label}</b></button>)}</div> : <div className="video-grid">{[0, 15, 4].map((n, i) => <button className="video-card" key={n} onClick={() => setDetail({ title: `GAMEPLAY 0${i + 1}`, text: 'O vídeo original será disponibilizado em breve. Esta miniatura é uma imagem do projeto, não uma gravação de gameplay.' })}><img src={scenes[n]?.url} alt="Miniatura original do cenário" loading="lazy"/><span className="play-disc"><Play/></span><div><h3>GAMEPLAY 0{i + 1}</h3><p>VÍDEO EM BREVE</p></div></button>)}</div>}<p className="gallery-note">IMAGENS ORIGINAIS DO JOGO <span>·</span> VÍDEOS DE GAMEPLAY EM BREVE</p></section>
      <section className="experience section reveal"><div className="container experience-grid"><div className="experience-image"><img src={scenes[15]?.url} alt="Confronto com bots nas ruas originais de Nova Lima" loading="lazy"/><span className="experience-tag"><Crosshair size={16}/> DESENVOLVA SUAS HABILIDADES</span></div><div className="experience-copy"><Eyebrow>DO TREINO AO CONFRONTO</Eyebrow><h2>JOGUE DO<br/><span>SEU JEITO.</span></h2><p>Enfrente bots, desenvolva suas habilidades e prepare-se para disputar partidas multiplayer em cenários inspirados na cidade de Nova Lima.</p><div className="experience-features"><span><Crosshair/> COMBATE CONTRA BOTS</span><span><Users/> PROPOSTA MULTIPLAYER</span><span><MapPin/> IDENTIDADE LOCAL</span></div><a href="#modos" className="text-button">EXPLORE OS MODOS <ArrowRight size={17}/></a></div></div></section>
      <section id="download" className="download-section section reveal"><img src={scenes[5]?.url} alt="" loading="lazy"/><div className="download-shade"/><div className="container download-content"><span className="download-icon"><ArrowDownToLine size={29}/></span><Eyebrow>SUA PRÓXIMA MISSÃO COMEÇA AQUI</Eyebrow><h2>PREPARE-SE PARA<br/>ENTRAR EM <span>NOVA LIMA</span></h2><p>Baixe o jogo, prepare seu equipamento e venha dominar as ruas.</p>{officialUrl(gameConfig.installerUrl) ? <a className="button button-primary download-button" href={officialUrl(gameConfig.installerUrl) ?? ''} target="_blank" rel="noopener noreferrer"><ArrowDownToLine/> BAIXAR NOVA LIMA UNDERGROUND <ArrowRight/></a> : <button className="button button-primary download-button" onClick={() => setDetail({ title: 'DOWNLOAD EM BREVE', text: 'O instalador oficial ainda não está disponível. Assim que o arquivo do jogo for publicado, você poderá baixá-lo aqui.' })}><ArrowDownToLine/> BAIXAR NOVA LIMA UNDERGROUND <ArrowRight size={20}/></button>}<div className="download-meta"><span className="status-dot"/> DOWNLOAD DISPONÍVEL EM BREVE <span>·</span> <Monitor size={14}/> PLATAFORMAS A CONFIRMAR</div><p className="download-disclaimer">O projeto está em desenvolvimento. A ação está só começando.</p></div></section>
      <section id="comunidade" className="community-section container reveal"><div><Eyebrow>NÃO ENTRE SOZINHO</Eyebrow><h2>O UNDERGROUND<br/>É DA <span>COMUNIDADE.</span></h2><p>Acompanhe o projeto. Faça parte da próxima fase.</p></div><div className="social-grid">{[['Discord', 'discord', Users], ['YouTube', 'youtube', Play], ['Instagram', 'instagram', Gamepad2]].map(([label, key, Icon]) => { const IconComponent = Icon as typeof Users; const url = officialUrl(gameConfig.community[key as 'discord' | 'youtube' | 'instagram']); return url ? <a key={String(label)} href={url} target="_blank" rel="noopener noreferrer" className="social-card"><IconComponent/><strong>{String(label)}</strong><ArrowRight size={17}/></a> : <button key={String(label)} className="social-card" onClick={() => setDetail({ title: String(label), text: 'O link oficial da comunidade será adicionado em breve.' })}><IconComponent/><div><strong>{String(label)}</strong><small>LINK OFICIAL EM BREVE</small></div><ArrowRight size={17}/></button>; })}</div></section>
    </main>
    <footer className="site-footer container"><div className="footer-top"><div><Brand large/><p>Um novo jeito de viver os combates urbanos.</p></div><a href="#inicio" className="back-top">VOLTAR AO TOPO <ArrowDown className="rotate-180" size={16}/></a></div><div className="footer-bottom"><span>© 2026 NOVA LIMA UNDERGROUND. Todos os direitos reservados.</span><span>FEITO PARA QUEM VIVE A AÇÃO.</span><button onClick={() => setDetail({ title: 'Contato', text: 'O canal oficial de contato será informado em breve.' })}>CONTATO <ArrowRight size={12}/></button></div></footer>
    <aside className="music-control" aria-label="Controle de música ambiente">{musicMessage && <p className="music-notice" role="status">Trilha de violão em breve. O áudio definitivo ainda não foi adicionado.</p>}<button aria-label={musicOn ? 'Pausar música' : 'Reproduzir música'} onClick={() => void toggleMusic()}>{musicOn ? <Pause size={16}/> : <Play size={16}/>}</button><div className="music-label"><strong>AMBIENTE <AudioLines size={12}/></strong><span>{musicOn ? 'VIOLÃO · LIGADO' : 'VIOLÃO · DESLIGADO'}</span></div><Volume2 size={14}/><Slider aria-label="Volume da música" value={[volume]} onValueChange={values => setVolume(values[0] ?? 30)} max={100} step={1} className="music-slider"/></aside>
    {officialUrl(gameConfig.musicUrl) && <audio ref={audioRef} src={gameConfig.musicUrl} loop preload="none" onPause={() => setMusicOn(false)} onPlay={() => setMusicOn(true)} onError={() => { setMusicOn(false); setMusicMessage(true); }}/>}
    <Dialog open={detail !== null} onOpenChange={open => { if (!open) setDetail(null); }}><DialogContent className="detail-dialog"><DialogTitle>{detail?.title}</DialogTitle><DialogDescription>{detail?.text}</DialogDescription>{detail?.image && <img src={detail.image} alt={detail.title}/>} {detail?.video && <video controls playsInline preload="none" src={detail.video}/>}</DialogContent></Dialog>
    <Dialog open={loginOpen} onOpenChange={setLoginOpen}><DialogContent className="auth-dialog"><div className="auth-mark"><Crosshair size={33}/></div><DialogTitle>{user ? 'SEU PERFIL DE JOGADOR' : 'ENTRE NO UNDERGROUND'}</DialogTitle><DialogDescription>{user ? 'Seu nome e avatar. Sua identidade no Underground.' : 'Conecte sua conta e faça parte de Nova Lima Underground.'}</DialogDescription>{user ? <div className="profile-form">{officialUrl(avatar) && <img className="profile-avatar" src={avatar} alt="Seu avatar" referrerPolicy="no-referrer"/>}<label>Nome do jogador<input value={profileName} onChange={e => setProfileName(e.target.value)} maxLength={40}/></label><label>Endereço HTTPS do avatar<input value={avatar} onChange={e => setAvatar(e.target.value)} type="url" placeholder="https://"/></label><button className="button button-primary" disabled={busy} onClick={() => void saveProfile()}>SALVAR PERFIL</button><button className="text-button" onClick={async () => { await supabase.auth.signOut(); setUser(null); setLoginOpen(false); }}>SAIR DA CONTA <ArrowRight size={16}/></button></div> : <div className="auth-providers"><button className="google-button" disabled={busy} onClick={() => void login('google')}><GoogleMark/> Continuar com Google</button><button className="apple-button" disabled={busy} onClick={() => void login('apple')}>Continuar com Apple</button><span className="auth-note">APPLE: CONFIGURAÇÃO DO DESENVOLVEDOR PENDENTE</span></div>}{authMessage && <p className="auth-message" role="status">{authMessage}</p>}<p className="auth-private"><Shield size={13}/> Seu perfil é privado e vinculado à sua conta.</p></DialogContent></Dialog>
  </div>;
}
