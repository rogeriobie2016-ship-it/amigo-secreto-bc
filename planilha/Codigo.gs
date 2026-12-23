/**
 * Amigo Secreto da Brazil Conference: cadastro, sorteio e e-mails.
 * Mora dentro de uma Planilha Google, na conta que vai mandar os e-mails.
 *
 * Um Gmail comum só manda 100 e-mails por dia. Por isso cada pessoa recebe um só: "você recebeu o seu presente".
 * O cadastro e o sorteio aparecem no próprio site. O que passar do limite entra na fila e sai no dia seguinte.
 *
 * Nada sai sozinho: sorteio e entrega só acontecem pelo menu "Amigo Secreto". A única exceção é quando alguém
 * perde o próprio link e pede de novo no site.
 * Passo a passo em LEIA-ME.md.
 */

/** Os presentes de cada grupo, e a reserva que entra quando os do link 1 acabam. Gerado por scripts/planilha.mjs. */
const PRESENTES = {"video":["taca-cafu","vira-tempo","nazare","caramelo","trio","vitrola","ecobag","microfone","globo","paodequeijo","chinelomae","passa"],"todos":["taca-cafu","vira-tempo","nazare","caramelo","trio","vitrola","ecobag","microfone","convite","fone","caderno","abada","pandeiro","spray","receita","calculadora","cacto","caneca","timbau","pouso","escada","congelamento","aviaozinho","globo","passagem","bomdia","capa","diploma","tacaca","boi","rede","cordel","pequi","terere","paodequeijo","isopor","chimarrao","casaco","passa","panetone","ondinhas","farofa","tia","abraco","chinelomae","crachafixo","garrafacafe","casacos","carregador","cadeira","comentario","oculosprograma","mapatia","tradutor","guardanapo","tenis","fonetraducao","primeirafila","bateria","fotopalestrante","cadernobc","sono","wifi","micdavez","slide","guardavento","brinde","brasilia","metro","turbante","bolsa","oculosagostinho","taxi","pasteldona","vassoura","barril","sanduiche","marreta","buzina","bacalhau","sofa","banquinho","violao","capaze","bau","porta","paredao","confessionario","lider","plantao","fantastico","voice","lencinho","piao","discoxuxa","nave","milhao","maisumslide","ata","audio","printfamilia","corrente","bencao","rica","convidado2","azuldourado","oculospixel","sextou","pombo","capivara","gato","vaquinha","filtro","legenda","figurinha","joinha","sumido","acai","muiraquita","redebarco","banhocheiro","leque","castanha","farinhadagua","guardabelem","sombrinha","sanfona","chapeucouro","cuscuzeira","fitinha","acaraje","bonecoolinda","jangada","quadrilha","renda","berrante","onca","violacaipira","pamonha","empadao","ipe","tesourinha","chinelobonito","bonde","cadeirapraia","pastelfeira","uai","moqueca","guardasp","pandeiroroda","coxinha","poncho","espeto","pinhao","barreado","capacuritiba","canecablumenau","gralha","tainha","brigadeiro","marmita","bolocenoura","guarana","coador","farofachurrasco","feijoada","arroz","pacoca","leitecond","tapioca","docinho","estrogonofe","hotdog","romeu","tempero","sacolas","toalha","filtrobarro","latabiscoito","capacontrole","galinha","album","fita","tamagotchi","merendeira","interclasse","caneta","cartolina","radio","portao","meia","peru","pave","metas","meiaamarela","lentilha","especial","piscapisca","roma","fotofamilia","taca-cafu-a","taca-cafu-b","vira-tempo-a","vira-tempo-b","bomdia-a","bomdia-b","nazare-a","nazare-b","caramelo-a","caramelo-b","trio-a","trio-b","garrafacafe-a","garrafacafe-b","tradutor-a","tradutor-b","paredao-a","paredao-b","printfamilia-a","printfamilia-b","capivara-a","capivara-b","cordel-a","cordel-b","bonecoolinda-a","bonecoolinda-b","paodequeijo-a","paodequeijo-b","chimarrao-a","chimarrao-b","marmita-a","marmita-b","chinelomae-a","chinelomae-b","passa-a","passa-b","pave-a","pave-b","metas-a","metas-b"],"reserva_video":["taca-cafu-a","taca-cafu-b","vira-tempo-a","vira-tempo-b","nazare-a","nazare-b","caramelo-a","caramelo-b","trio-a","trio-b","paodequeijo-a","paodequeijo-b","chinelomae-a","chinelomae-b","passa-a","passa-b"]};

const GRUPOS = { video: 'Galera do vídeo', todos: 'Organizadores' };
const FUSO = 'America/New_York';
const ABAS = {
  Pessoas: ['id', 'grupo', 'nome', 'email', 'funcao', 'area', 'cidade', 'codigo', 'criado', 'tirou', 'reenvios', 'ultimo_reenvio'],
  Presentes: ['grupo', 'de', 'para', 'presente', 'recado', 'criado', 'avisado', 'aberto', 'musica'],
  Ajustes: ['ajuste', 'valor', 'para que serve'],
};
const AJUSTES = [
  ['cadastro', 'aberto', 'Escreva "fechado" para parar de receber cadastros.'],
  ['chega_em_video', '', 'Link 1: quando os presentes podem ser abertos, no horário de Boston. Vazio: na hora em que são enviados.'],
  ['chega_em_todos', '2026-12-25 08:00', 'Link 2: quando os presentes podem ser abertos, no horário de Boston.'],
  ['presentes_video', '1', 'Link 1: quantos presentes cada pessoa manda e recebe.'],
  ['presentes_todos', '1', 'Link 2: quantos presentes cada pessoa manda e recebe.'],
  ['site_video', 'https://rogeriobie2016-ship-it.github.io/amigo-secreto-bc/gravacao/', 'Endereço do link 1, da galera do vídeo.'],
  ['site_todos', 'https://rogeriobie2016-ship-it.github.io/amigo-secreto-bc/organizadores/', 'Endereço do link 2, de todos os organizadores.'],
];
const LIMITE = { nome: 40, email: 120, funcao: 60, area: 80, cidade: 60, recado: 400, pessoas: 600, reenvios: 3, reserva: 15 };

// ——— o menu da planilha ———

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Amigo Secreto')
    .addItem('1. Preparar a planilha', 'preparar')
    .addItem('2. Ver como está', 'situacao')
    .addSeparator()
    .addItem('3a. Completar os pares da gravação (link 1)', 'completarGravacao')
    .addItem('3b. Sortear só os organizadores (link 2)', 'sortearOrganizadores')
    .addItem('4. Ver quem ainda não escolheu', 'faltam')
    .addSeparator()
    .addItem('5. Mandar um e-mail de teste para mim', 'testar')
    .addItem('6. Entregar os presentes agora', 'entregar')
    .addItem('Ligar a entrega automática no dia', 'ligarEntrega')
    .addItem('Desligar a entrega automática', 'desligarEntrega')
    .addToUi();
}

function preparar() {
  const planilha = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(ABAS).forEach((nome) => {
    if (planilha.getSheetByName(nome)) return;
    const aba = planilha.insertSheet(nome);
    aba.appendRow(ABAS[nome]);
    aba.setFrozenRows(1);
    if (nome === 'Ajustes') AJUSTES.forEach((linha) => aba.appendRow(linha.map(texto_)));
  });
  dizer_('Pronto. Agora é implantar o app da Web: passo 3 do LEIA-ME.');
}

function situacao() {
  const linhas = Object.keys(GRUPOS).map((g) => {
    const p = pessoas_().filter((x) => x.grupo === g);
    const dados = presentes_().filter((x) => x.grupo === g);
    return `${GRUPOS[g]}: ${p.length} cadastros, ${p.filter((x) => x.tirou).length} no sorteio, ${dados.length} presentes escolhidos, ${dados.filter((x) => !x.avisado).length} e-mails na fila, ${dados.filter((x) => x.aberto).length} presentes abertos.`;
  });
  dizer_(`${linhas.join('\n')}\n\nE-mails que a conta ainda pode mandar hoje: ${MailApp.getRemainingDailyQuota()}.`);
}

// Um sorteio por link: os cadastros fecham em horas diferentes, e um não pode mexer no outro.
// Link 1: ninguém espera sorteio. Cada cadastro novo já entra na conta, e aqui só se resolve quem sobrou no fim.
const NA_HORA = 'video';

/** Quem ainda pode mandar para quem ainda precisa receber, na ordem de chegada. O que já foi tirado não muda. */
function ligar_(todas, n) {
  const tirou = Object.fromEntries(todas.map((p) => [p.id, p.tirou.split(' ').filter(Boolean)]));
  const recebe = (id) => todas.filter((p) => tirou[p.id].includes(id)).length;
  // quem acabou de entrar tira primeiro. Com um presente por pessoa, ninguém tira quem o tirou: fecha roda de três
  const troca = (p, q) => n === 1 && tirou[q.id].includes(p.id);
  todas.slice().reverse().forEach((p) => todas.forEach((q) => {
    if (p !== q && tirou[p.id].length < n && !tirou[p.id].includes(q.id) && recebe(q.id) < n && !troca(p, q)) tirou[p.id].push(q.id);
  }));
  return { tirou, recebe };
}
const quantos_ = (g) => Math.max(1, Math.floor(Number(ajustes_()[`presentes_${g}`])) || 1);
const guardar_ = (todas, tirou) => todas.forEach((p) => tirou[p.id].join(' ') !== p.tirou && gravar_('Pessoas', p.linha, 'tirou', tirou[p.id].join(' ')));

function completarGravacao() {
  const trava = travar_();
  try {
    const todas = pessoas_().filter((p) => p.grupo === NA_HORA);
    if (todas.length < 2) return void dizer_('Ainda não tem gente suficiente. Precisa de pelo menos duas pessoas.');
    const n = Math.min(todas.length - 1, quantos_(NA_HORA));
    const { tirou, recebe } = ligar_(todas, n);
    // quem sobrou manda para quem tem menos e recebe de quem mandou menos: alguém fica com um presente a mais
    const mudou = new Set();
    todas.forEach((p) => {
      while (tirou[p.id].length < n) {
        const para = embaralhar_(todas.filter((q) => q !== p && !tirou[p.id].includes(q.id))).sort((a, b) => recebe(a.id) - recebe(b.id))[0];
        tirou[p.id].push(para.id);
      }
      while (recebe(p.id) < n) {
        const de = embaralhar_(todas.filter((q) => q !== p && !tirou[q.id].includes(p.id))).sort((a, b) => tirou[a.id].length - tirou[b.id].length || tirou[p.id].includes(a.id) - tirou[p.id].includes(b.id))[0];
        tirou[de.id].push(p.id);
      }
    });
    todas.forEach((p) => tirou[p.id].join(' ') !== p.tirou && mudou.add(p.nome));
    guardar_(todas, tirou);
    dizer_(mudou.size ? `Pronto, ninguém ficou de fora. Estas pessoas têm mais um presente para mandar, avise no grupo:\n\n${[...mudou].join(', ')}` : 'Todo mundo da gravação já tem o seu par.');
  } finally {
    trava.releaseLock();
  }
}
function sortearOrganizadores() {
  sortear_('todos');
}

/** Uma roda só: cada um dá para os próximos da roda e recebe dos anteriores, a mesma conta para todos. Quem chega depois entra em outra roda. */
function sortear_(g) {
  const trava = travar_();
  try {
    const fora = pessoas_().filter((p) => p.grupo === g && !p.tirou);
    if (!fora.length) return void dizer_(`${GRUPOS[g]}: ninguém esperando sorteio.`);
    if (fora.length < 2) return void dizer_(`${GRUPOS[g]}: só uma pessoa esperando. O sorteio precisa de pelo menos duas.`);
    const roda = embaralhar_(fora);
    const n = Math.min(roda.length - 1, Math.max(1, Math.floor(Number(ajustes_()[`presentes_${g}`])) || 1));
    roda.forEach((p, i) => gravar_('Pessoas', p.linha, 'tirou', Array.from({ length: n }, (_, j) => roda[(i + 1 + j) % roda.length].id).join(' ')));
    dizer_(`${GRUPOS[g]}: ${roda.length} pessoas sorteadas. Cada uma manda e recebe ${n} presente(s).\n\nAvise no grupo: o site já mostra para cada pessoa quem ela tirou.`);
  } finally {
    trava.releaseLock();
  }
}

/** Para cobrar no grupo, sem gastar e-mail. */
function faltam() {
  const dados = presentes_();
  const nomes = pessoas_().filter((p) => aindaDeve_(p, dados).length).map((p) => p.nome);
  dizer_(nomes.length ? `Ainda não escolheram o presente (${nomes.length}):\n\n${nomes.join(', ')}` : 'Todo mundo que está no sorteio já escolheu.');
}

function testar() {
  const eu = Session.getEffectiveUser().getEmail();
  cartaPresente_({ grupo: 'todos', nome: 'Teste', email: eu, codigo: '0'.repeat(64) });
  dizer_(`Mandei para ${eu}. O botão desse teste abre o site, mas não abre um presente.`);
}

function entregar() {
  entregar_(false);
}
/** Chamada pelo relógio do Google quando a entrega automática está ligada. */
function entregarSozinho() {
  if (entregar_(true) && Object.keys(GRUPOS).every(chegou_)) desligarEntrega_();
}

function entregar_(sozinho) {
  const abertos = Object.keys(GRUPOS).filter(chegou_);
  if (!abertos.length) return void (sozinho || dizer_('Ainda não chegou a hora marcada em Ajustes (chega_em_video e chega_em_todos, horário de Boston).'));
  const trava = travar_();
  try {
    // ninguém fica sem no dia: o que não foi enviado sai da árvore da BC. Sem data marcada, a conta segue aberta
    abertos.filter(chegaEm_).forEach((g) => {
      pessoas_().filter((p) => p.grupo === g).forEach((p) => aindaDeve_(p, presentes_()).forEach((para) => {
        const livre = embaralhar_(livres_(g, para))[0];
        aba_('Presentes').appendRow([g, '', para, livre, 'Este veio direto da árvore da Brazil Conference pra você. Feliz Natal!', agora_(), '', '', ''].map(texto_));
        // a dívida está paga: quem não enviou já não pode enviar
        gravar_('Pessoas', p.linha, 'tirou', pessoas_().find((x) => x.id === p.id).tirou.split(' ').filter((x) => x !== para).join(' ') || '-');
      }));
    });
  } finally {
    trava.releaseLock();
  }
  // um e-mail por pessoa, mesmo com vários presentes
  const dados = presentes_();
  const todas = pessoas_();
  const lista = todas.filter((p) => {
    if (!abertos.includes(p.grupo) || !dados.some((x) => x.para === p.id && !x.avisado)) return false;
    // sozinho, espera chegar tudo; pelo menu, avisa do que já chegou
    return !sozinho || !todas.some((q) => aindaDeve_(q, dados).includes(p.id));
  });
  const enviar = (p) => {
    cartaPresente_(p);
    dados.filter((x) => x.para === p.id && !x.avisado).forEach((x) => gravar_('Presentes', x.linha, 'avisado', agora_()));
  };
  if (!sozinho) return void mandarParaTodos_(lista, '"você recebeu o seu presente"', enviar);
  const cabem = lista.slice(0, MailApp.getRemainingDailyQuota());
  cabem.forEach(enviar);
  return cabem.length === lista.length;
}

function ligarEntrega() {
  desligarEntrega_();
  ScriptApp.newTrigger('entregarSozinho').timeBased().everyMinutes(15).create();
  dizer_(`Ligada. Link 2: os e-mails saem sozinhos a partir de ${ajustes_().chega_em_todos} (horário de Boston). Link 1: cada pessoa recebe o aviso quando todos os presentes dela tiverem chegado.`);
}
function desligarEntrega() {
  desligarEntrega_();
  dizer_('Desligada. Nada sai sem você clicar.');
}
function desligarEntrega_() {
  ScriptApp.getProjectTriggers().forEach((t) => t.getHandlerFunction() === 'entregarSozinho' && ScriptApp.deleteTrigger(t));
}

/** Pergunta antes, manda até onde o limite do dia deixa e conta o que faltou. */
function mandarParaTodos_(lista, oQue, enviar) {
  if (!lista.length) return void dizer_('Ninguém para avisar agora.');
  const ui = SpreadsheetApp.getUi();
  const cabem = Math.min(lista.length, MailApp.getRemainingDailyQuota());
  const aviso = cabem < lista.length ? ` O limite de hoje só deixa mandar ${cabem}.` : '';
  if (ui.alert('Amigo Secreto', `Mandar ${oQue} para ${lista.length} pessoa(s)?${aviso}`, ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  lista.slice(0, cabem).forEach(enviar);
  dizer_(`${cabem} e-mail(s) enviados.${cabem < lista.length ? ' Para o resto sair sozinho amanhã, use "Ligar a entrega automática no dia".' : ''}`);
}

// ——— o que o site chama ———

function doGet() {
  return ContentService.createTextOutput('Amigo Secreto da Brazil Conference: tudo certo por aqui.');
}

function doPost(e) {
  let saida;
  try {
    const pedido = JSON.parse(e.postData.contents);
    const acao = Object.prototype.hasOwnProperty.call(ACOES, pedido.acao) ? ACOES[pedido.acao] : null;
    if (!acao) throw erro_('pedido');
    saida = Object.assign({ ok: true }, acao(pedido));
  } catch (falha) {
    if (!falha.codigo) console.error(falha);
    saida = { ok: false, erro: falha.codigo || 'servidor' };
  }
  return ContentService.createTextOutput(JSON.stringify(saida)).setMimeType(ContentService.MimeType.JSON);
}

const ACOES = {
  cadastrar(d) {
    const grupo = grupo_(d.grupo);
    const nome = limpar_(d.nome, LIMITE.nome);
    const email = limpar_(d.email, LIMITE.email).toLowerCase();
    const funcao = limpar_(d.funcao, LIMITE.funcao);
    const area = limpar_(d.area, LIMITE.area);
    const cidade = limpar_(d.cidade, LIMITE.cidade);
    if (!nome || !funcao || !area) throw erro_('faltou');
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(email)) throw erro_('email');
    const trava = travar_();
    try {
      const todas = pessoas_();
      // quem já entrou recebe o link por e-mail: a resposta nunca entrega o código de outra pessoa
      if (todas.some((x) => x.grupo === grupo && x.email === email)) throw erro_('repetido');
      if (ajustes_().cadastro !== 'aberto') throw erro_('fechado');
      if (todas.length >= LIMITE.pessoas) throw erro_('cheio');
      const codigo = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
      aba_('Pessoas').appendRow([Utilities.getUuid().slice(0, 8), grupo, nome, email, funcao, area, cidade, codigo, agora_(), '', '0', ''].map(texto_));
      SpreadsheetApp.flush();
      if (grupo === NA_HORA) {
        const dela = pessoas_().filter((p) => p.grupo === grupo);
        guardar_(dela, ligar_(dela, quantos_(grupo)).tirou);
        SpreadsheetApp.flush();
      }
      return Object.assign({ codigo }, retrato_(pessoa_(codigo)));
    } finally {
      trava.releaseLock();
    }
  },

  /** Perdeu o link. Gasta e-mail, então tem limite, e a resposta é a mesma exista ou não o cadastro. */
  reenviar(d) {
    const trava = travar_();
    try {
      if (MailApp.getRemainingDailyQuota() <= LIMITE.reserva) throw erro_('cheio');
      const email = limpar_(d.email, LIMITE.email).toLowerCase();
      const p = pessoas_().find((x) => x.grupo === grupo_(d.grupo) && x.email === email);
      const descansou = p && (!p.ultimo_reenvio || new Date() - new Date(p.ultimo_reenvio) > 60000);
      if (p && descansou && Number(p.reenvios) < LIMITE.reenvios) {
        carta_(p, 'O seu link do Amigo Secreto', `${p.nome}, aqui está o seu link`, ['Por ele você vê quem tirou, escolhe o presente e abre o seu quando chegar.'], 'Abrir o Amigo Secreto', 'link');
        gravar_('Pessoas', p.linha, 'reenvios', String(Number(p.reenvios) + 1));
        gravar_('Pessoas', p.linha, 'ultimo_reenvio', agora_());
      }
      return {};
    } finally {
      trava.releaseLock();
    }
  },

  eu(d) {
    return retrato_(pessoa_(d.codigo));
  },

  enviar(d) {
    const recado = limpar_(d.recado, LIMITE.recado, true);
    const trava = travar_();
    try {
      const p = pessoa_(d.codigo);
      if (!p.tirou) throw erro_('sorteio');
      if (chegaEm_(p.grupo) && chegou_(p.grupo)) throw erro_('tarde');
      const para = aindaDeve_(p, presentes_())[0];
      if (!para) throw erro_('enviado');
      if (!recado) throw erro_('faltou');
      if (!livres_(p.grupo, para).includes(d.presente)) throw erro_('usado');
      // a música é opcional: só o código do vídeo do YouTube
      const musica = /^[\w-]{11}$/.test(d.musica || '') ? d.musica : '';
      aba_('Presentes').appendRow([p.grupo, p.id, para, d.presente, recado, agora_(), '', '', musica].map(texto_));
      SpreadsheetApp.flush();
      return retrato_(p);
    } finally {
      trava.releaseLock();
    }
  },

  abrir(d) {
    const p = pessoa_(d.codigo);
    const x = presentes_().find((y) => y.para === p.id && y.presente === d.presente);
    if (x && !x.aberto && chegou_(p.grupo)) gravar_('Presentes', x.linha, 'aberto', agora_());
    return {};
  },
};

/** Tudo o que uma pessoa pode ver. Nunca sai e-mail nem código de ninguém, e o que ela ganhou só aparece no dia. */
function retrato_(p) {
  const porId = indice_(pessoas_());
  const dados = presentes_();
  const quem = (id) => (porId[id] ? { nome: porId[id].nome, funcao: porId[id].funcao, area: porId[id].area, cidade: porId[id].cidade } : { nome: 'Brazil Conference', funcao: '', area: '', cidade: '' });
  const devo = aindaDeve_(p, dados);
  const quando = chegaEm_(p.grupo);
  const aberto = chegou_(p.grupo);
  const prazo = quando && aberto;
  return {
    nome: p.nome,
    grupo: p.grupo,
    chegaEm: quando ? quando.toISOString() : null,
    tirou: devo.length && !prazo ? quem(devo[0]) : null,
    restam: prazo ? 0 : devo.length,
    // no link 1, quantas pessoas ainda faltam aparecer para ela mandar
    espera: p.grupo === NA_HORA ? Math.max(0, quantos_(p.grupo) - p.tirou.split(' ').filter(Boolean).length) : 0,
    mandei: dados.filter((x) => x.de === p.id).map((x) => ({ presente: x.presente, recado: x.recado, musica: x.musica, para: quem(x.para) })),
    ganhei: aberto ? dados.filter((x) => x.para === p.id).map((x) => ({ presente: x.presente, recado: x.recado, musica: x.musica, de: quem(x.de) })) : [],
    livres: devo.length && !prazo ? livres_(p.grupo, devo[0]) : [],
  };
}

/** Para quem a pessoa ainda precisa mandar, na ordem do sorteio. */
function aindaDeve_(p, dados) {
  const foi = new Set(dados.filter((x) => x.de === p.id).map((x) => x.para));
  return p.tirou.split(' ').filter((id) => id && id !== '-' && !foi.has(id));
}

/** Presente escolhido sai da lista. Quando todos do grupo já saíram, começa uma nova edição, mas ninguém ganha o mesmo duas vezes. */
function livres_(grupo, para) {
  const dados = presentes_().filter((x) => x.grupo === grupo);
  const jaTem = dados.filter((x) => x.para === para).map((x) => x.presente);
  const vezes = (id) => dados.filter((x) => x.presente === id).length;
  const principais = PRESENTES[grupo].filter((id) => !jaTem.includes(id));
  const ineditos = principais.filter((id) => !vezes(id));
  if (ineditos.length) return ineditos;
  const todos = principais.concat((PRESENTES[`reserva_${grupo}`] || []).filter((id) => !jaTem.includes(id)));
  const menos = Math.min(...todos.map(vezes));
  return todos.filter((id) => vezes(id) === menos);
}

// ——— os e-mails ———

function cartaPresente_(p) {
  carta_(p, `${p.nome}, alguém da BC tirou você`, `Oi, ${p.nome}!`, ['Você recebeu o seu presente no Amigo Secreto da Brazil Conference.', 'Alguém da equipe escolheu pensando em você e escreveu o porquê. O presente é de mentirinha. O recado é de verdade.', 'No final, você ainda vira estrela de filme natalino brasileiro. Baixa o seu cartão de Natal e agradece no grupo quem te mandou o presente.'], 'Abrir meu presente', 'presente_recebido');
}

function carta_(p, assunto, titulo, corpo, botao, conteudo) {
  const site = ajustes_()[`site_${p.grupo}`];
  if (!/^https:\/\//.test(site || '')) throw erro_('site');
  const link = `${site}?utm_source=email&utm_medium=email&utm_campaign=bc27_amigo_secreto&utm_content=${conteudo}#eu=${p.codigo}`;
  const fonte = "font-family:'Bricolage Grotesque',Arial,sans-serif";
  const html = `<div style="background:#F5F4EC;padding:24px 12px;${fonte}">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#0B5E37;border-radius:20px">
    <tr><td style="padding:32px 28px 8px;color:#FBF99D;font-size:15px;font-weight:700;${fonte}">AMIGO SECRETO DA BRAZIL CONFERENCE</td></tr>
    <tr><td style="padding:0 28px;color:#FFFFFF;font-size:32px;line-height:1.1;font-weight:800;${fonte}">${escapar_(titulo)}</td></tr>
    <tr><td style="padding:16px 28px 24px;color:#FFFFFF;font-size:17px;line-height:1.5;${fonte}">${corpo.map(escapar_).join('<br><br>')}</td></tr>
    <tr><td style="padding:0 28px 28px"><a href="${escapar_(link)}" style="display:inline-block;background:#FBF99D;color:#0B5E37;padding:16px 26px;border-radius:14px;font-size:18px;font-weight:800;text-decoration:none;${fonte}">${escapar_(botao)}</a></td></tr>
    <tr><td style="padding:0 28px 28px;color:#D7E9DF;font-size:13px;line-height:1.5;${fonte}">${RODAPE}</td></tr>
  </table>
</div>`;
  MailApp.sendEmail({ to: p.email, subject: assunto, body: `${titulo}\n\n${corpo.join('\n\n')}\n\n${botao}: ${link}\n\n${RODAPE}`, htmlBody: html, name: 'Amigo Secreto da Brazil Conference' });
}

// ——— ferramentas ———

const RODAPE = 'Você recebeu este e-mail porque se cadastrou no Amigo Secreto da Brazil Conference. O link é só seu, então não encaminha. Os presentes são fictícios e as pessoas citadas não participam nem endossam.';
const erro_ = (codigo) => Object.assign(new Error(codigo), { codigo });
const agora_ = () => new Date().toISOString();
const escapar_ = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** O apóstrofo faz a planilha guardar como texto: nem fórmula, nem data trocada. */
const texto_ = (v) => `'${v}`;
const grupo_ = (g) => {
  if (!Object.prototype.hasOwnProperty.call(GRUPOS, g)) throw erro_('pedido');
  return g;
};
function limpar_(v, max, linhas) {
  if (typeof v !== 'string') return '';
  const s = linhas ? v.replace(/\r\n?/g, '\n') : v.replace(/\s+/g, ' ');
  return Array.from(s.trim()).slice(0, max).join('');
}
function travar_() {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(20000)) throw erro_('servidor');
  return trava;
}
const aba_ = (nome) => SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nome);
function ler_(nome) {
  const [cabeca, ...linhas] = aba_(nome).getDataRange().getValues();
  return linhas.map((l, i) => Object.assign({ linha: i + 2 }, Object.fromEntries(cabeca.map((c, j) => [c, l[j] instanceof Date ? Utilities.formatDate(l[j], FUSO, 'yyyy-MM-dd HH:mm') : String(l[j])]))));
}
const pessoas_ = () => ler_('Pessoas').filter((p) => p.id);
const presentes_ = () => ler_('Presentes').filter((p) => p.para);
const ajustes_ = () => Object.fromEntries(ler_('Ajustes').map((a) => [a.ajuste, a.valor.trim()]));
/** Sem data em Ajustes, o presente abre assim que é enviado. */
const chegaEm_ = (grupo) => {
  const quando = ajustes_()[`chega_em_${grupo}`];
  return quando ? Utilities.parseDate(quando, FUSO, 'yyyy-MM-dd HH:mm') : null;
};
const chegou_ = (grupo) => !chegaEm_(grupo) || new Date() >= chegaEm_(grupo);
const gravar_ = (nome, linha, coluna, valor) => aba_(nome).getRange(linha, ABAS[nome].indexOf(coluna) + 1).setValue(texto_(valor));
const indice_ = (lista) => Object.fromEntries(lista.map((p) => [p.id, p]));
function pessoa_(codigo) {
  const p = typeof codigo === 'string' && /^[0-9a-f]{64}$/.test(codigo) && pessoas_().find((x) => x.codigo === codigo);
  if (!p) throw erro_('codigo');
  return p;
}
function embaralhar_(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const dizer_ = (s) => SpreadsheetApp.getUi().alert('Amigo Secreto', s, SpreadsheetApp.getUi().ButtonSet.OK);
