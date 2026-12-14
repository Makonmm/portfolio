import React, { useState, useEffect, useRef } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useLocation
} from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import matter from 'gray-matter';
import { Buffer } from 'buffer';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

if (typeof window !== 'undefined') {
  window.Buffer = Buffer;
}


const PROJECTS = [
  {
    id: 'SOC_SIM',
    title: 'SOC Simulator',
    description:
      'Plataforma de automação de SOC que integra Engenharia de Dados e Security. Processa arquivos .pcap via containers, indexa no Elasticsearch e utiliza um Agente de IA (Llama 3.3) para triagem automática e geração de relatórios.',
    tags: ['Elastic Stack', 'Docker', 'Llama 3.3', 'Zeek'],
    type: 'Blue Team + AI',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7427788590413385729/?originTrackingId=UjnLNB0rTfYc693WN9Iazg%3D%3D'
  },
  {
    id: 'SEC_POT',
    title: 'AI SecPot',
    description:
      'Infraestrutura de honeypot na AWS. Captura TTPs adversários e usa um Agente LLM para correlacionar eventos e comportamentos suspeitos, alimentando um painel de simulação de SOC.',
    tags: ['AWS', 'LLM Agent', 'Python', 'Threat Intel'],
    type: 'Cloud + AI',
    link: 'https://github.com/Makonmm/AI-SecPot'
  },
  {
    id: 'LOG_AI',
    title: 'Logger AI',
    description:
      'Ferramenta de pesquisa em Offsec que simula Keyloggers/RATs. Captura contexto de janelas, exfiltra via Discord Webhook e usa IA para estruturar logs.',
    tags: ['Python', 'WinAPI', 'LLM Analysis'],
    type: 'Offsec + AI',
    link: 'https://github.com/Makonmm/LoggerAI'
  },
  {
    id: 'C2_RAT',
    title: 'Remote Control (C2)',
    description:
      'Desenvolvimento de infraestrutura de Comando e Controle (C2). Permite administração remota via shell, transferência de arquivos, e keylogging. Focado em simulações Red Team.',
    tags: ['Socket TCP/IP', 'C2 Arch', 'Red Team'],
    type: 'Malw. Dev',
    link: 'https://github.com/Makonmm/mwRAT'
  },
  {
    id: 'NET_CLF',
    title: 'Malicious Traffic Classifier',
    description:
      'Modelo de Deep Learning com PyTorch para classificar tráfego de rede como malicioso ou benigno. Foco em detecção de anomalias em pacotes.',
    tags: ['PyTorch', 'Deep Learning', 'Network Sec'],
    type: 'Cyber Ops',
    link: 'https://github.com/Makonmm/network-traffic-analyzer'
  },
  {
    id: 'DS_BOT',
    title: 'Discord LLM DeepSearch',
    description:
      "Chatbot avançado com memória de contexto e capacidade de 'Deep Search' na web via comandos. Integra LLMs para processar consultas complexas e manter histórico.",
    tags: ['Discord API', 'LLM', 'Web Scraping'],
    type: 'Automation'
  },
  {
    id: 'FRAUD_AI',
    title: 'Credit Card Fraud Detector',
    description:
      'Modelo preditivo capaz de identificar fraudes em transações financeiras. Atingiu 99% de acurácia em dados não vistos (blind test).',
    tags: ['Scikit-Learn', 'Numpy', 'Fraud Ops'],
    type: 'Finance Sec'
  },
  {
    id: 'CPP_SIGN',
    title: 'Digital Sign Classificator',
    description:
      'Classificador desenvolvido do zero em C++ para validação de certificados e assinaturas digitais. Foco em alta performance e eficiência de memória.',
    tags: ['C++', 'Cryptography'],
    type: 'Low Level',
    link: 'https://github.com/Makonmm/Machine-Learning-Projects/tree/master/DigitalSignML'
  },
  {
    id: 'FACE_CNN',
    title: 'Facial Landmark Detection',
    description:
      'Rede Neural Convolucional (CNN) via Keras para biometria. Detecta pontos-chave (olhos, nariz, mandíbula) para autenticação e análise facial.',
    tags: ['Keras', 'TensorFlow', 'Computer Vision'],
    type: 'Biometrics',
    link: 'https://github.com/Makonmm/facial-landmark-detector'
  }
];

const SKILL_CATEGORIES = [
  {
    title: 'Offensive Security',
    items: ['Pentesting', 'Nmap / Wireshark', 'OWASP', 'Cryptography', 'Metasploit', 'Burp Suite', 'Social Engineering', 'Maldev']
  },
  {
    title: 'Defensive Security',
    items: ['Threat Intelligence', 'SIEM Architecture', 'IAM / AWS Security', 'Firewall Rules', 'Vulnerability Mgmt', 'Incident Response', 'Network Infra']
  },
  {
    title: 'Artificial Intelligence',
    items: ['LLM Agents', 'PyTorch & TensorFlow', 'Computer Vision (CNNs)', 'Machine/Deep Learning']
  },
  {
    title: 'Dev & Cloud Ops',
    items: ['Python (Advanced)', 'C++', 'AWS Cloud', 'Docker / Containers', 'Linux / Bash Scripting', 'SQL / PostgreSQL']
  }
];

const CERTIFICATES = [
  { name: 'Professional Cloud Security (CPCS)', issuer: 'IBSEC', date: 'Jan 2026', image: '/images/cloud_ibsec.PNG' },
  { name: 'Red Team Operations (CRTOM)', issuer: 'Red Team Leaders', date: 'Dez 2025', image: '/images/crtom.PNG' },
  { name: 'Certified Ethical Hacker (CEH)', issuer: 'IBSEC', date: 'Mar 2025', image: '/images/ceh.PNG' },
  { name: 'Analista SOC (IC-SOC-380)', issuer: 'IBSEC', date: 'Abr 2025', image: '/images/soc.PNG' },
  { name: 'AWS Cloud Practitioner', issuer: 'AWS', date: 'Ago 2025', image: '/images/awsEssentials.PNG' },
  { name: 'IBM AI Engineering', issuer: 'IBM', date: 'Dez 2024', image: '/images/ibm.PNG' }
];

const EXPERIENCES = [
  {
    role: 'Desenvolvedor RPA (Python)',
    company: 'Data Opportunity',
    period: 'Jun 2026 - Presente',
    description:
      'Atuação em automação robótica de processos (RPA) desenvolvendo bots com foco em otimizar processos comerciais.',
    tech: ['Python', 'RPA', 'Automação']
  },
  {
    role: 'Estagiário de TI',
    company: 'Sitcon Tecnologia da Informação',
    period: 'Mai 2026 - Jun 2026',
    description:
      'Atuação presencial em suporte técnico, manutenção e administração de banco de dados.',
    tech: ['Suporte Técnico', 'Banco de Dados', 'TI']
  },
  {
    role: 'Cyber Threat Hunter (freelance)',
    company: 'IPV7 [HuntersPay]',
    period: 'Abr 2025 - Presente',
    description:
      'Detecção e investigação proativa de vulnerabilidades e ameaças utilizando Threat Hunting e Bug Bounty em redes e aplicações. Atingindo o TOP 1 no Ranking de reports de vulnerabilidades na plataforma.',
    tech: ['Threat Hunting', 'Forensics', 'Python', 'Bug Bounty']
  },
  {
    role: 'Suporte de Infraestrutura',
    company: 'ARC TECH BRASIL',
    period: 'Mar 2023 - Fev 2024',
    description:
      'Implantação e gerenciamento de infraestrutura de redes. Configuração de Firewalls, VPNs e monitoramento de tráfego.',
    tech: ['Network Infra', 'Firewall', 'VPN', 'Security']
  },
  {
    role: 'Suporte Técnico N1',
    company: 'Ibi - Internet Brasileira Incrível',
    period: 'Out 2022 - Mar 2023',
    description:
      'Suporte especializado em infraestrutura ISP. Configuração de roteadores e troubleshooting de conectividade.',
    tech: ['ISP Ops', 'Troubleshooting', 'Networking']
  }
];

const SOCIAL_LINKS = [
  { name: 'GitHub', url: 'https://github.com/Makonmm' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/matheus-henrique-ramos-siqueira/' },
  { name: 'TryHackMe', url: 'https://tryhackme.com/p/zurawie' },
  { name: 'HackerRank', url: 'https://www.hackerrank.com/profile/matheushenriqu45' }
];

const NAV = [
  { hash: 'sobre', label: 'sobre' },
  { hash: 'projetos', label: 'projetos' },
  { hash: 'experiencia', label: 'experiência' },
  { hash: 'habilidades', label: 'habilidades' },
  { hash: 'certificados', label: 'certificados' },
  { hash: 'links', label: 'links' }
];

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const ext = { target: '_blank', rel: 'noopener noreferrer' };

const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const useMarkdownPosts = () => {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const loadPosts = async () => {
      const modules = import.meta.glob('./content/*.md', { query: '?raw', import: 'default' });
      const loaded = [];

      for (const path in modules) {
        const raw = await modules[path]();
        const { data, content } = matter(raw);
        const slug = path.split('/').pop().replace('.md', '');
        loaded.push({ ...data, content, slug, id: data.id || slug });
      }

      const toDate = (d) => new Date(d?.split('/').reverse().join('-') || 0);
      setPosts(loaded.sort((a, b) => toDate(b.date) - toDate(a.date)));
    };

    loadPosts();
  }, []);

  return posts;
};

/* ------------------------------------------------------------------ */
/* Cabeçalho / rodapé                                                 */
/* ------------------------------------------------------------------ */

const Header = () => (
  <header>
    <h1 className="text-2xl font-bold text-zinc-100 sm:text-3xl">
      <Link to="/" className="!text-zinc-100 !no-underline">
        Matheus Henrique
      </Link>
    </h1>
    <p className="mt-1 text-zinc-500">Computer Science | Cybersecurity &amp; AI</p>

    <nav className="mt-6 text-sm">
      {NAV.map((n) => (
        <React.Fragment key={n.hash}>
          <Link to={{ pathname: '/', hash: `#${n.hash}` }}>{n.label}</Link>
          <span className="text-zinc-700"> | </span>
        </React.Fragment>
      ))}
      <Link to="/writeups">writeups</Link>
    </nav>

    <hr />
  </header>
);

const Footer = ({ onTerminal }) => {
  const now = new Date();
  const updated = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  return (
    <footer className="mt-16 text-sm text-zinc-500">
      <hr />
      <p>
        © {now.getFullYear()} Matheus Henrique. Última atualização: {updated}.
      </p>
      <p className="mt-1">
        <a href="#top">voltar ao topo</a>
        <span className="text-zinc-700"> | </span>
        <button onClick={onTerminal} className="text-emerald-400 underline underline-offset-[3px] hover:text-emerald-300">
          abrir terminal
        </button>
      </p>
    </footer>
  );
};

/* ------------------------------------------------------------------ */
/* Terminal (aberto pelo rodapé)                                       */
/* ------------------------------------------------------------------ */

const Terminal = ({ onClose }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState(['Digite "help" para ver os comandos.']);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView();
  }, [history]);

  const run = (e) => {
    if (e.key === 'Escape') return onClose();
    if (e.key !== 'Enter') return;

    const cmd = input.trim().toLowerCase();
    let out = '';

    switch (cmd) {
      case 'help':
        out = 'Comandos: ls, whoami, contact, date, clear, exit';
        break;
      case 'ls':
        out = 'drwx------ home/\ndrwxr-xr-x writeups/\ndrwxr-xr-x projects/\n-r--r--r-- about_me.txt';
        break;
      case 'whoami':
        out = 'Visitor (UID: 1001) | Gid: 1001 | Groups: 1001(guest)';
        break;
      case 'contact':
        out = SOCIAL_LINKS.map((l) => `${l.name}: ${l.url}`).join('\n');
        break;
      case 'sudo':
        out = 'user is not in the sudoers file. This incident will be reported.';
        break;
      case 'date':
        out = new Date().toString();
        break;
      case 'clear':
        setHistory([]);
        setInput('');
        return;
      case 'exit':
        onClose();
        return;
      default:
        out = cmd ? `bash: ${cmd}: command not found` : '';
    }

    setHistory((h) => [...h, `guest@matheush:~$ ${cmd}`, out]);
    setInput('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex h-72 w-[calc(100%-2rem)] max-w-md flex-col border border-zinc-700 bg-[#050505] text-sm">
      <div className="flex justify-between border-b border-zinc-800 px-3 py-1 text-xs text-zinc-500">
        <span>terminal</span>
        <button onClick={onClose} className="hover:text-zinc-200">fechar</button>
      </div>
      <div className="flex-grow overflow-y-auto p-3">
        {history.map((line, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${line.startsWith('guest@') ? 'text-emerald-400' : 'text-zinc-400'}`}>
            {line}
          </div>
        ))}
        <div className="flex">
          <span className="mr-2 whitespace-nowrap text-emerald-400">guest@matheush:~$</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={run}
            aria-label="comando"
            className="w-full bg-transparent text-zinc-100 outline-none"
            autoFocus
            spellCheck="false"
          />
        </div>
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Páginas                                                            */
/* ------------------------------------------------------------------ */

const HomePage = ({ posts }) => {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView(), 50);
  }, [hash]);

  return (
    <>
      <p>
        Bem-vindo(a) ao meu portfólio. Aqui você encontra informações técnicas e
        profissionais sobre mim.
      </p>

      <h2 id="sobre">Sobre</h2>
      <p>
        Estou graduando em Ciência da Computação e faço estágio na área de automação de
        processos (RPA). Tenho interesse e experiência prática em IA, RPA e
        Cibersegurança. Atualmente estou nos melhores 2% do ranking do TryHackMe e também
        já alcancei o top 1 de uma plataforma privada de Bug Bounty.
      </p>

      <h2 id="projetos">Projetos</h2>
      {PROJECTS.map((p) => (
        <div key={p.id} className="mb-7">
          <h3>
            {p.link ? <a href={p.link} {...ext}>{p.title}</a> : p.title}
            <span className="font-normal text-zinc-500"> ({p.type})</span>
          </h3>
          <p>{p.description}</p>
          <p className="text-sm text-zinc-500">{p.tags.join(', ')}</p>
        </div>
      ))}

      <h2 id="experiencia">Experiência</h2>
      {EXPERIENCES.map((e) => (
        <div key={`${e.company}-${e.role}`} className="mb-7">
          <h3>{e.role}</h3>
          <p className="text-zinc-400">
            {e.company}, {e.period}
          </p>
          <p>{e.description}</p>
          <p className="text-sm text-zinc-500">{e.tech.join(', ')}</p>
        </div>
      ))}

      <h2 id="habilidades">Habilidades</h2>
      <dl>
        {SKILL_CATEGORIES.map((c) => (
          <div key={c.title} className="mb-4">
            <dt className="font-bold text-zinc-100">{c.title}</dt>
            <dd>{c.items.join(', ')}</dd>
          </div>
        ))}
      </dl>

      <h2 id="certificados">Certificados</h2>
      <ul className="list-disc space-y-1 pl-6 marker:text-zinc-600">
        {CERTIFICATES.map((c) => (
          <li key={c.name}>
            <a href={c.image} {...ext}>{c.name}</a>
            <span className="text-zinc-500"> — {c.issuer}, {c.date}</span>
          </li>
        ))}
      </ul>

      {posts.length > 0 && (
        <>
          <h2 id="writeups">Writeups recentes</h2>
          <ul className="list-disc space-y-1 pl-6 marker:text-zinc-600">
            {posts.slice(0, 3).map((post) => (
              <li key={post.id}>
                <Link to={`/writeups/${post.id}`}>{post.title}</Link>
                <span className="text-zinc-500"> — {post.date}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm">
            <Link to="/writeups">ver todos</Link>
          </p>
        </>
      )}

      <h2 id="links">Links</h2>
      <ul className="list-disc space-y-1 pl-6 marker:text-zinc-600">
        {SOCIAL_LINKS.map((l) => (
          <li key={l.name} className="break-words">
            {l.name}: <a href={l.url} {...ext}>{prettyUrl(l.url)}</a>
          </li>
        ))}
      </ul>
    </>
  );
};

const WriteupsPage = ({ posts }) => (
  <>
    <h2 className="!mt-0">Writeups</h2>
    {posts.length > 0 ? (
      <ul className="list-disc space-y-2 pl-6 marker:text-zinc-600">
        {posts.map((post) => (
          <li key={post.id}>
            <Link to={`/writeups/${post.id}`}>{post.title}</Link>
            <span className="text-zinc-500"> — {post.date}</span>
            {post.tags?.length > 0 && (
              <span className="text-sm text-zinc-600"> ({post.tags.slice(0, 3).join(', ')})</span>
            )}
          </li>
        ))}
      </ul>
    ) : (
      <p className="text-zinc-500">Nenhum writeup publicado ainda.</p>
    )}
  </>
);

const md = {
  h1: ({ node, ...p }) => <h2 className="text-xl" {...p} />,
  h2: ({ node, ...p }) => <h2 {...p} />,
  h3: ({ node, ...p }) => <h3 className="mb-3 mt-8" {...p} />,
  p: ({ node, ...p }) => <p className="mb-5" {...p} />,
  ul: ({ node, ...p }) => <ul className="mb-5 list-disc space-y-1 pl-6 marker:text-zinc-600" {...p} />,
  ol: ({ node, ...p }) => <ol className="mb-5 list-decimal space-y-1 pl-6 marker:text-zinc-600" {...p} />,
  a: ({ node, ...p }) => <a {...ext} {...p} />,
  strong: ({ node, ...p }) => <strong className="text-zinc-100" {...p} />,
  blockquote: ({ node, ...p }) => <blockquote className="my-5 border-l-2 border-zinc-700 pl-4 text-zinc-400" {...p} />,
  hr: () => <hr />,
  img: ({ node, ...p }) => <img className="my-5 h-auto max-w-full" alt="" {...p} />,
  table: ({ node, ...p }) => (
    <div className="my-5 overflow-x-auto">
      <table className="border-collapse text-sm" {...p} />
    </div>
  ),
  th: ({ node, ...p }) => <th className="border border-zinc-700 px-3 py-1 text-left text-zinc-100" {...p} />,
  td: ({ node, ...p }) => <td className="border border-zinc-700 px-3 py-1" {...p} />,
  pre: ({ children }) => <>{children}</>,
  code({ node, className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '');
    const text = String(children);

    if (match || text.includes('\n')) {
      return (
        <div className="my-5 border border-zinc-800 text-sm">
          <SyntaxHighlighter
            style={vscDarkPlus}
            language={match ? match[1] : 'text'}
            PreTag="div"
            customStyle={{ margin: 0, padding: '1rem', background: 'transparent' }}
          >
            {text.replace(/\n$/, '')}
          </SyntaxHighlighter>
        </div>
      );
    }

    return (
      <code className="bg-zinc-900 px-1 text-[0.95em] text-zinc-100" {...props}>
        {children}
      </code>
    );
  }
};

const ArticleReader = ({ posts }) => {
  const { id } = useParams();
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return (
      <>
        <h2 className="!mt-0">404 — arquivo não encontrado</h2>
        <p>
          <Link to="/writeups">voltar para os writeups</Link>
        </p>
      </>
    );
  }

  return (
    <article>
      <p className="text-sm">
        <Link to="/writeups">« writeups</Link>
      </p>
      <h2 className="!mb-1 !mt-6 text-2xl">{post.title}</h2>
      <p className="text-sm text-zinc-500">
        {post.date}
        {post.tags?.length > 0 && ` — ${post.tags.join(', ')}`}
      </p>
      <hr />
      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]} components={md}>
        {post.content}
      </ReactMarkdown>
    </article>
  );
};

/* ------------------------------------------------------------------ */
/* App                                                                */
/* ------------------------------------------------------------------ */

function App() {
  const posts = useMarkdownPosts();
  const [terminalOpen, setTerminalOpen] = useState(false);

  return (
    <Router>
      <div id="top" className="mx-auto max-w-[70ch] px-5 py-10 sm:py-14">
        <Header />

        <main>
          <Routes>
            <Route path="/" element={<HomePage posts={posts} />} />
            <Route path="/writeups" element={<WriteupsPage posts={posts} />} />
            <Route path="/writeups/:id" element={<ArticleReader posts={posts} />} />
          </Routes>
        </main>

        <Footer onTerminal={() => setTerminalOpen(true)} />
      </div>

      {terminalOpen && <Terminal onClose={() => setTerminalOpen(false)} />}
    </Router>
  );
}

export default App;
