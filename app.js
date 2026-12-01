/* ==========================================================================
   ÔnibusRota Escolar — aplicação principal (JavaScript puro)
   ETE — Escola Técnica Estadual Arcoverde-PE · Prof. Wellygton Carvalho
   Equipe: Daniel · Gabriela · Matheus · Nicolas · Paulo Kayko

   Organização:
   1. Configuração e dados demonstrativos   6. Telas administrativas
   2. Persistência (LocalStorage)           7. Mapa e simulação
   3. Estado da aplicação                   8. Área do aluno
   4. Utilitários                           9. Área do motorista / relatórios
   5. Componentes de interface             10. Busca global e eventos
   ========================================================================== */

(function () {
  'use strict';

  // ==================== 1. CONFIGURAÇÃO E DADOS DEMONSTRATIVOS ====================
  const STORAGE_KEY = 'onibusrota_escolar_v2';
  const ADMIN_SESSION_KEY = 'onibusrota_admin_v2';
  const ADMIN_USER = 'admin@arcorota.demo';
  const ADMIN_PASS = 'adm2026';
  const ARCOVERDE_CENTER = [-8.4192, -37.0539];
  const SIM_BASE_SPEED = 0.032; // segmentos por segundo na velocidade normal
  const AVG_BUS_SPEED_KMH = 24;

  const LANDMARKS = [
    { name: 'Praça da Bandeira (Centro)', bairro: 'Centro', lat: -8.4189, lng: -37.0537 },
    { name: 'Praça de São Cristóvão', bairro: 'São Cristóvão', lat: -8.4235, lng: -37.046 },
    { name: 'Terminal Rodoviário', bairro: 'São Miguel', lat: -8.4224, lng: -37.0585 },
    { name: 'Largo da Sucupira', bairro: 'Sucupira', lat: -8.4138, lng: -37.0595 },
    { name: 'Entrada Cohab I', bairro: 'Cohab I', lat: -8.431, lng: -37.0642 },
    { name: 'Praça da Boa Vista', bairro: 'Boa Vista', lat: -8.4115, lng: -37.0472 },
    { name: 'Av. José Bonifácio', bairro: 'São Geraldo', lat: -8.4158, lng: -37.0612 },
    { name: 'Praça Winston Siqueira', bairro: 'Centro', lat: -8.4184, lng: -37.0522 },
  ];

  const VIEW_LABELS = {
    'area-aluno': 'Acompanhar ônibus',
    mapa: 'Linhas e horários',
    'area-motorista': 'Área do motorista',
    'admin-login': 'Acesso administrativo',
    dashboard: 'Painel geral',
    rotas: 'Rotas escolares',
    veiculos: 'Veículos',
    motoristas: 'Motoristas',
    alunos: 'Alunos',
    escolas: 'Escolas',
    relatorios: 'Relatórios',
    configuracoes: 'Configurações',
  };

  const ADMIN_VIEWS = new Set([
    'dashboard',
    'rotas',
    'veiculos',
    'motoristas',
    'alunos',
    'escolas',
    'relatorios',
    'configuracoes',
  ]);

  const ICONS = {
    students:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.4"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 11h4M19 9v4"/></svg>',
    routes:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h6a4 4 0 0 0 0-8H10a4 4 0 0 1 0-8h6"/></svg>',
    drivers:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    schools:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21V9l9-5 9 5v12"/><path d="M9 21v-6h6v6M3 21h18"/></svg>',
    buses:
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M7 8h4M7 11h7"/><circle cx="7" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/></svg>',
  };

  function createSeedData() {
    return {
      schools: [
        {
          id: 'sch-1',
          name: 'ETE Arcoverde — Escola Técnica Estadual',
          address: 'Av. Pedro II, s/n — BR-232',
          bairro: 'São Cristóvão',
          phone: '(87) 3821-9001',
          manager: 'Coordenação Pedagógica (exemplo)',
          lat: -8.4268,
          lng: -37.0432,
          status: 'Ativa',
        },
        {
          id: 'sch-2',
          name: 'EREM Carlos Rios',
          address: 'Av. Cel. Antônio Japiassu, 410',
          bairro: 'Centro',
          phone: '(87) 3821-9002',
          manager: 'Direção Escolar (exemplo)',
          lat: -8.4198,
          lng: -37.0548,
          status: 'Ativa',
        },
        {
          id: 'sch-3',
          name: 'Escola Municipal São Geraldo',
          address: 'Rua José Bonifácio, 215',
          bairro: 'São Geraldo',
          phone: '(87) 3821-9003',
          manager: 'Gestão Escolar (exemplo)',
          lat: -8.4152,
          lng: -37.0615,
          status: 'Ativa',
        },
        {
          id: 'sch-4',
          name: 'Escola Estadual Boa Vista',
          address: 'Rua Augusto Cavalcanti, 180',
          bairro: 'Boa Vista',
          phone: '(87) 3821-9004',
          manager: 'Secretaria Escolar (exemplo)',
          lat: -8.4115,
          lng: -37.0472,
          status: 'Ativa',
        },
      ],
      vehicles: [
        {
          id: 'veh-1',
          code: 'BUS-01',
          plate: 'PEQ-4A12',
          model: 'Marcopolo Volare W9',
          year: 2020,
          capacity: 28,
          inspection: '2027-03-15',
          status: 'Em operação',
          driverId: 'drv-1',
        },
        {
          id: 'veh-2',
          code: 'BUS-02',
          plate: 'PEQ-7B45',
          model: 'Volare Fly 10',
          year: 2021,
          capacity: 26,
          inspection: '2027-02-15',
          status: 'Em operação',
          driverId: 'drv-2',
        },
        {
          id: 'veh-3',
          code: 'BUS-03',
          plate: 'PEQ-2C88',
          model: 'Marcopolo Senior',
          year: 2022,
          capacity: 32,
          inspection: '2027-11-20',
          status: 'Disponível',
          driverId: 'drv-3',
        },
        {
          id: 'veh-4',
          code: 'BUS-04',
          plate: 'PEQ-9D31',
          model: 'Micro-ônibus Volare',
          year: 2018,
          capacity: 20,
          inspection: '2026-10-10',
          status: 'Em manutenção',
          driverId: 'drv-4',
        },
        {
          id: 'veh-5',
          code: 'BUS-05',
          plate: 'PEQ-6F77',
          model: 'Neobus Thunder+',
          year: 2023,
          capacity: 40,
          inspection: '2027-06-01',
          status: 'Em operação',
          driverId: 'drv-5',
        },
      ],
      drivers: [
        {
          id: 'drv-1',
          name: 'Carlos Henrique Batista',
          cpf: '111.222.333-01',
          phone: '(87) 99100-1001',
          cnh: '04581293401',
          cnhCategory: 'D',
          cnhValidity: '2028-09-15',
          vehicleId: 'veh-1',
          routeId: 'rot-1',
          status: 'Ativo',
        },
        {
          id: 'drv-2',
          name: 'Marcos Antônio Moura',
          cpf: '222.333.444-02',
          phone: '(87) 99100-1002',
          cnh: '05892341202',
          cnhCategory: 'D',
          cnhValidity: '2027-11-20',
          vehicleId: 'veh-2',
          routeId: 'rot-2',
          status: 'Ativo',
        },
        {
          id: 'drv-3',
          name: 'Luciana Nascimento',
          cpf: '333.444.555-03',
          phone: '(87) 99100-1003',
          cnh: '06123498703',
          cnhCategory: 'E',
          cnhValidity: '2029-04-10',
          vehicleId: 'veh-3',
          routeId: 'rot-3',
          status: 'Ativo',
        },
        {
          id: 'drv-4',
          name: 'Severino Alves Souza',
          cpf: '444.555.666-04',
          phone: '(87) 99100-1004',
          cnh: '03981276404',
          cnhCategory: 'D',
          cnhValidity: '2026-08-30',
          vehicleId: 'veh-4',
          routeId: '',
          status: 'Afastado',
        },
        {
          id: 'drv-5',
          name: 'Joelma Barbosa Lima',
          cpf: '555.666.777-05',
          phone: '(87) 99100-1005',
          cnh: '07234510805',
          cnhCategory: 'D',
          cnhValidity: '2028-01-22',
          vehicleId: 'veh-5',
          routeId: 'rot-4',
          status: 'Ativo',
        },
      ],
      routes: [
        {
          id: 'rot-1',
          code: 'ARC-01',
          name: 'São Cristóvão → Centro / ETE',
          origin: 'Praça de São Cristóvão',
          destination: 'ETE Arcoverde',
          shift: 'Manhã',
          driverId: 'drv-1',
          vehicleId: 'veh-1',
          status: 'Ativa',
          color: '#1d4ed8',
          stops: [
            { name: 'Praça de São Cristóvão', bairro: 'São Cristóvão', lat: -8.4235, lng: -37.046 },
            { name: 'Av. Cel. Antônio Japiassu', bairro: 'Centro', lat: -8.4195, lng: -37.0536 },
            { name: 'Terminal Rodoviário', bairro: 'São Miguel', lat: -8.4224, lng: -37.0585 },
            { name: 'ETE Arcoverde', bairro: 'São Cristóvão', lat: -8.4268, lng: -37.0432 },
          ],
        },
        {
          id: 'rot-2',
          code: 'ARC-02',
          name: 'Cohab I & II → EREM Carlos Rios',
          origin: 'Entrada Cohab I',
          destination: 'EREM Carlos Rios (Centro)',
          shift: 'Tarde',
          driverId: 'drv-2',
          vehicleId: 'veh-2',
          status: 'Ativa',
          color: '#d97706',
          stops: [
            { name: 'Entrada Cohab I', bairro: 'Cohab I', lat: -8.431, lng: -37.0642 },
            { name: 'Praça Cohab II', bairro: 'Cohab II', lat: -8.4275, lng: -37.0608 },
            { name: 'Ponto São Geraldo', bairro: 'São Geraldo', lat: -8.4165, lng: -37.061 },
            { name: 'EREM Carlos Rios (Centro)', bairro: 'Centro', lat: -8.4198, lng: -37.0548 },
          ],
        },
        {
          id: 'rot-3',
          code: 'ARC-03',
          name: 'Sucupira & Boa Vista → Centro',
          origin: 'Largo da Sucupira',
          destination: 'ETE Arcoverde',
          shift: 'Manhã',
          driverId: 'drv-3',
          vehicleId: 'veh-3',
          status: 'Planejada',
          color: '#0f766e',
          stops: [
            { name: 'Largo da Sucupira', bairro: 'Sucupira', lat: -8.4138, lng: -37.0595 },
            { name: 'Rua da Boa Vista', bairro: 'Boa Vista', lat: -8.4115, lng: -37.0472 },
            { name: 'Praça Winston Siqueira', bairro: 'Centro', lat: -8.4184, lng: -37.0522 },
            { name: 'ETE Arcoverde', bairro: 'São Cristóvão', lat: -8.4268, lng: -37.0432 },
          ],
        },
        {
          id: 'rot-4',
          code: 'ARC-04',
          name: 'Boa Vista → Centro / ETE',
          origin: 'Praça da Boa Vista',
          destination: 'ETE Arcoverde',
          shift: 'Tarde',
          driverId: 'drv-5',
          vehicleId: 'veh-5',
          status: 'Ativa',
          color: '#7c3aed',
          stops: [
            { name: 'Praça da Boa Vista', bairro: 'Boa Vista', lat: -8.4115, lng: -37.0472 },
            { name: 'Praça Winston Siqueira', bairro: 'Centro', lat: -8.4184, lng: -37.0522 },
            { name: 'Av. Cel. Antônio Japiassu', bairro: 'Centro', lat: -8.4195, lng: -37.0536 },
            { name: 'ETE Arcoverde', bairro: 'São Cristóvão', lat: -8.4268, lng: -37.0432 },
          ],
        },
      ],
      students: [
        {
          id: 'stu-1',
          name: 'Ana Exemplo',
          registration: '2026-ETE-001',
          schoolId: 'sch-1',
          grade: '2º ano EM — Desenvolvimento de Sistemas',
          address: 'Av. Cel. Antônio Japiassu, 210',
          bairro: 'Centro',
          guardian: 'Responsável Exemplo 01',
          guardianPhone: '(87) 99200-0001',
          routeId: 'rot-1',
          boardingStop: 'Av. Cel. Antônio Japiassu',
        },
        {
          id: 'stu-2',
          name: 'Lucas Exemplo',
          registration: '2026-ETE-002',
          schoolId: 'sch-1',
          grade: '1º ano EM — Redes de Computadores',
          address: 'Av. Cel. Antônio Japiassu, 190',
          bairro: 'Centro',
          guardian: 'Responsável Exemplo 02',
          guardianPhone: '(87) 99200-0002',
          routeId: 'rot-1',
          boardingStop: 'Av. Cel. Antônio Japiassu',
        },
        {
          id: 'stu-3',
          name: 'Beatriz Exemplo',
          registration: '2026-CAR-011',
          schoolId: 'sch-2',
          grade: '3º ano EM — Turma A',
          address: 'Rua 04, Quadra B, 12',
          bairro: 'Cohab I',
          guardian: 'Responsável Exemplo 03',
          guardianPhone: '(87) 99200-0003',
          routeId: 'rot-2',
          boardingStop: 'Entrada Cohab I',
        },
        {
          id: 'stu-4',
          name: 'Pedro Exemplo',
          registration: '2026-CAR-014',
          schoolId: 'sch-2',
          grade: '2º ano EM — Turma C',
          address: 'Rua da Integração, 78',
          bairro: 'Cohab II',
          guardian: 'Responsável Exemplo 04',
          guardianPhone: '(87) 99200-0004',
          routeId: 'rot-2',
          boardingStop: 'Praça Cohab II',
        },
        {
          id: 'stu-5',
          name: 'Camila Exemplo',
          registration: '2026-SGE-021',
          schoolId: 'sch-3',
          grade: '8º ano EF — Turma A',
          address: 'Rua José Bonifácio, 98',
          bairro: 'São Geraldo',
          guardian: 'Responsável Exemplo 05',
          guardianPhone: '(87) 99200-0005',
          routeId: 'rot-2',
          boardingStop: 'Ponto São Geraldo',
        },
        {
          id: 'stu-6',
          name: 'Rafael Exemplo',
          registration: '2026-BVI-007',
          schoolId: 'sch-4',
          grade: '9º ano EF — Turma B',
          address: 'Travessa Sucupira, 30',
          bairro: 'Sucupira',
          guardian: 'Responsável Exemplo 06',
          guardianPhone: '(87) 99200-0006',
          routeId: 'rot-3',
          boardingStop: 'Largo da Sucupira',
        },
        {
          id: 'stu-7',
          name: 'Mariana Exemplo',
          registration: '2026-ETE-018',
          schoolId: 'sch-1',
          grade: '3º ano EM — Logística',
          address: 'Rua Augusto Cavalcanti, 110',
          bairro: 'Boa Vista',
          guardian: 'Responsável Exemplo 07',
          guardianPhone: '(87) 99200-0007',
          routeId: 'rot-4',
          boardingStop: 'Praça da Boa Vista',
        },
        {
          id: 'stu-8',
          name: 'Gabriel Exemplo',
          registration: '2026-ETE-022',
          schoolId: 'sch-1',
          grade: '1º ano EM — Administração',
          address: 'Praça Winston Siqueira, 15',
          bairro: 'Centro',
          guardian: 'Responsável Exemplo 08',
          guardianPhone: '(87) 99200-0008',
          routeId: 'rot-4',
          boardingStop: 'Praça Winston Siqueira',
        },
      ],
      activities: [
        {
          id: 'act-1',
          text: 'Sistema inicializado com as rotas demonstrativas de Arcoverde-PE.',
          time: 'Hoje · dados iniciais',
        },
        {
          id: 'act-2',
          text: 'Veículo BUS-01 atribuído à rota ARC-01 em modo simulado.',
          time: 'Hoje · demonstração',
        },
        {
          id: 'act-3',
          text: 'Veículo BUS-04 sinalizado em manutenção preventiva.',
          time: 'Hoje · demonstração',
        },
      ],
      boardingRequests: [],
      trips: {
        'drv-1': { status: 'Em rota', currentStopIndex: 1, boarded: ['stu-1'] },
        'drv-2': { status: 'Aguardando início', currentStopIndex: 0, boarded: [] },
        'drv-3': { status: 'Aguardando início', currentStopIndex: 0, boarded: [] },
        'drv-5': { status: 'Aguardando início', currentStopIndex: 0, boarded: [] },
      },
      settings: {
        simSpeed: 1,
        mapProvider: 'leaflet',
        selectedStudentId: 'stu-1',
        selectedDriverId: 'drv-1',
        studentBairro: '',
        studentRouteId: '',
        studentStop: '',
      },
    };
  }

  // ==================== 2. PERSISTÊNCIA ====================
  const Storage = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return this.seed();
        const parsed = JSON.parse(raw);
        return this.normalize(parsed);
      } catch (error) {
        return this.seed();
      }
    },
    normalize(parsed) {
      const seed = createSeedData();
      const data = {
        schools: Array.isArray(parsed.schools) ? parsed.schools : seed.schools,
        vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : seed.vehicles,
        drivers: Array.isArray(parsed.drivers) ? parsed.drivers : seed.drivers,
        routes: Array.isArray(parsed.routes) ? parsed.routes : seed.routes,
        students: Array.isArray(parsed.students) ? parsed.students : seed.students,
        activities: Array.isArray(parsed.activities) ? parsed.activities : [],
        boardingRequests: Array.isArray(parsed.boardingRequests) ? parsed.boardingRequests : [],
        trips: parsed.trips && typeof parsed.trips === 'object' ? parsed.trips : {},
        settings: Object.assign({}, seed.settings, parsed.settings || {}),
      };
      return data;
    },
    save(data) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch (error) {
        return false;
      }
    },
    seed() {
      const data = createSeedData();
      this.save(data);
      return data;
    },
    reset() {
      localStorage.removeItem(STORAGE_KEY);
      return this.seed();
    },
    clear() {
      const data = {
        schools: [],
        vehicles: [],
        drivers: [],
        routes: [],
        students: [],
        activities: [
          { id: uid('act'), text: 'Base demonstrativa limpa pelo usuário.', time: 'Hoje · ' + timeNow() },
        ],
        boardingRequests: [],
        trips: {},
        settings: Object.assign({}, createSeedData().settings),
      };
      this.save(data);
      return data;
    },
  };

  // ==================== 3. ESTADO ====================
  let state = Storage.load();
  let currentView = 'area-aluno';
  let isAdmin = sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  let pendingAdminView = null;
  let draftStops = [];
  let landmarkCursor = 0;

  // Mapa principal
  let map = null;
  let mapLayers = { routes: null, stops: null, schools: null, buses: null };
  let busMarkers = {};
  const sim = {};
  let simRunning = true;
  let simSpeed = Number(state.settings.simSpeed) || 1;
  let lastFrame = 0;
  let rafId = null;
  let tileErrors = 0;
  let usingGoogle = state.settings.mapProvider === 'google';
  let followingRouteId = null;

  // Área do aluno
  let miniMap = null;
  let miniLayers = null;
  let miniMarkers = {};
  let studentUserLocation = null;
  let lastStudentRenderKey = '';

  // ==================== 4. UTILITÁRIOS ====================
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function timeNow() {
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const parts = String(iso).split('-');
    if (parts.length !== 3) return iso;
    return parts[2] + '/' + parts[1] + '/' + parts[0];
  }

  function todayISO() {
    return new Date().toISOString().slice(0, 10);
  }

  function daysUntil(iso) {
    if (!iso) return null;
    const diff = new Date(iso + 'T00:00:00') - new Date(todayISO() + 'T00:00:00');
    return Math.round(diff / 86400000);
  }

  function isExpired(iso) {
    if (!iso) return false;
    return iso < todayISO();
  }

  function initials(name) {
    const parts = String(name || '')
      .replace(/\(.*?\)/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) return '--';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function maskCpf(value) {
    const digits = String(value).replace(/\D/g, '').slice(0, 11);
    return digits
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  function maskPhone(value) {
    const digits = String(value).replace(/\D/g, '').slice(0, 11);
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
    }
    return digits.replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
  }

  function maskPlate(value) {
    const clean = String(value)
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 7);
    return clean.length > 3 ? clean.slice(0, 3) + '-' + clean.slice(3) : clean;
  }

  function isValidCpf(value) {
    const digits = String(value).replace(/\D/g, '');
    if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
    let sum = 0;
    for (let i = 0; i < 9; i += 1) sum += Number(digits[i]) * (10 - i);
    let check = (sum * 10) % 11;
    if (check === 10) check = 0;
    if (check !== Number(digits[9])) return false;
    sum = 0;
    for (let i = 0; i < 10; i += 1) sum += Number(digits[i]) * (11 - i);
    check = (sum * 10) % 11;
    if (check === 10) check = 0;
    return check === Number(digits[10]);
  }

  function haversine(lat1, lng1, lat2, lng2) {
    const R = 6371000;
    const toRad = (v) => (v * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDistance(meters) {
    if (meters < 1000) return Math.round(meters) + ' m';
    return (meters / 1000).toFixed(1).replace('.', ',') + ' km';
  }

  function statusClass(label) {
    const value = String(label || '').toLowerCase();
    if (
      value.includes('suspens') ||
      value.includes('inativ') ||
      value.includes('afastad') ||
      value.includes('vencid') ||
      value.includes('manuten') ||
      value.includes('já passou')
    ) {
      return 'status-danger';
    }
    if (
      value.includes('planejad') ||
      value.includes('férias') ||
      value.includes('aguardando') ||
      value.includes('pausad') ||
      value.includes('atenção') ||
      value.includes('próxim')
    ) {
      return 'status-warning';
    }
    if (
      value.includes('ativ') ||
      value.includes('operação') ||
      value.includes('em rota') ||
      value.includes('dispon') ||
      value.includes('concluíd') ||
      value.includes('no seu ponto') ||
      value.includes('a caminho') ||
      value.includes('válid')
    ) {
      return 'status-success';
    }
    return 'status-neutral';
  }

  function statusHtml(label) {
    return '<span class="status-label ' + statusClass(label) + '">' + escapeHtml(label) + '</span>';
  }

  function logActivity(text) {
    state.activities.unshift({ id: uid('act'), text: text, time: 'Hoje · ' + timeNow() });
    state.activities = state.activities.slice(0, 30);
    Storage.save(state);
  }

  // ---- Consultas derivadas ----
  function getVehicle(id) {
    return state.vehicles.find((v) => v.id === id) || null;
  }
  function getDriver(id) {
    return state.drivers.find((d) => d.id === id) || null;
  }
  function getRoute(id) {
    return state.routes.find((r) => r.id === id) || null;
  }
  function getSchool(id) {
    return state.schools.find((s) => s.id === id) || null;
  }
  function getStudent(id) {
    return state.students.find((s) => s.id === id) || null;
  }

  function vehicleLabel(vehicle) {
    if (!vehicle) return 'Sem veículo';
    return vehicle.code + ' · ' + vehicle.plate;
  }

  function routeStudents(routeId) {
    return state.students.filter((s) => s.routeId === routeId);
  }

  function routeOccupancy(route) {
    const vehicle = getVehicle(route.vehicleId);
    const capacity = vehicle ? Number(vehicle.capacity) || 0 : 0;
    const total = routeStudents(route.id).length;
    return {
      total: total,
      capacity: capacity,
      percent: capacity > 0 ? Math.min(100, Math.round((total / capacity) * 100)) : 0,
    };
  }

  function getBairros() {
    const set = new Set();
    state.routes.forEach((route) => (route.stops || []).forEach((stop) => stop.bairro && set.add(stop.bairro.trim())));
    state.students.forEach((student) => student.bairro && set.add(student.bairro.trim()));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }

  function routePassesBairro(route, bairro) {
    if (!bairro || bairro === 'all') return true;
    const target = bairro.trim().toLowerCase();
    return (route.stops || []).some((stop) => (stop.bairro || '').trim().toLowerCase() === target);
  }

  function routeServesSchool(route, school) {
    if (!route || !school) return false;
    const destination = (route.destination || '').toLowerCase();
    if (destination.includes((school.name || '').split(' ')[0].toLowerCase())) return true;
    return (route.stops || []).some((stop) => haversine(stop.lat, stop.lng, school.lat, school.lng) < 600);
  }

  function studentBusNumber(route) {
    const vehicle = getVehicle(route && route.vehicleId);
    if (!vehicle) return '--';
    const match = vehicle.code.match(/(\d+)/);
    return match ? match[1].padStart(2, '0') : vehicle.code;
  }

  function getSimPosition(route) {
    const stops = route.stops || [];
    if (stops.length < 2) return null;
    if (!sim[route.id]) {
      sim[route.id] = { seg: 0, t: 0.08, dir: 1 };
    }
    const current = sim[route.id];
    const from = stops[Math.min(current.seg, stops.length - 1)];
    const to = stops[Math.min(current.seg + 1, stops.length - 1)];
    const lat = from.lat + (to.lat - from.lat) * current.t;
    const lng = from.lng + (to.lng - from.lng) * current.t;
    const progress = (current.seg + current.t) / (stops.length - 1);
    return { lat: lat, lng: lng, progress: progress, seg: current.seg, from: from, to: to };
  }

  // ==================== 5. COMPONENTES DE INTERFACE ====================
  function showToast(message, type) {
    const container = $('#toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' toast-' + type : '');
    toast.textContent = message;
    container.appendChild(toast);
    window.setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 220ms ease';
      window.setTimeout(() => toast.remove(), 240);
    }, 3600);
  }

  let modalReturnFocus = null;

  function openModal(options) {
    const modal = $('#app-modal');
    modalReturnFocus = document.activeElement;
    $('#modal-title').textContent = options.title || 'Detalhes';
    $('#modal-body').innerHTML = options.bodyHtml || '';
    const footer = $('#modal-footer');
    footer.innerHTML = '';
    $('#modal-dialog').classList.toggle('is-wide', Boolean(options.wide));

    const actions = options.actions && options.actions.length ? options.actions : [{ label: 'Fechar', variant: 'btn-primary' }];
    actions.forEach((action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn ' + (action.variant || 'btn-secondary');
      button.textContent = action.label;
      button.addEventListener('click', () => {
        if (action.onClick) action.onClick();
        else closeModal();
      });
      footer.appendChild(button);
    });

    modal.hidden = false;
    $('#modal-close-btn').focus();
  }

  function closeModal() {
    $('#app-modal').hidden = true;
    if (modalReturnFocus && modalReturnFocus.focus) modalReturnFocus.focus();
  }

  function confirmAction(options) {
    openModal({
      title: options.title,
      bodyHtml: '<p>' + escapeHtml(options.message) + '</p>',
      actions: [
        { label: 'Cancelar', variant: 'btn-secondary', onClick: closeModal },
        {
          label: options.confirmLabel || 'Confirmar',
          variant: options.danger === false ? 'btn-primary' : 'btn-danger',
          onClick: function () {
            closeModal();
            options.onConfirm();
          },
        },
      ],
    });
  }

  function setFieldError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message || '';
  }

  function clearFieldErrors(scope) {
    $$('.field-error', scope).forEach((el) => (el.textContent = ''));
    $$('.form-control.is-invalid', scope).forEach((el) => el.classList.remove('is-invalid'));
  }

  function markInvalid(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('is-invalid');
  }

  function emptyState(title, description) {
    return (
      '<div class="empty-state">' +
      '<span class="empty-state-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7h18v13H3z"/><path d="M3 11h18M8 7V4h8v3"/></svg></span>' +
      '<p class="empty-state-title">' +
      escapeHtml(title) +
      '</p><p class="empty-state-desc">' +
      escapeHtml(description) +
      '</p></div>'
    );
  }

  // ==================== 6. NAVEGAÇÃO E ACESSO ====================
  function syncAdminUI() {
    const subnav = $('#admin-subnav');
    if (subnav) subnav.hidden = !isAdmin;
    const mobileLocked = $('#mobile-admin-locked');
    const mobileUnlocked = $('#mobile-admin-unlocked');
    if (mobileLocked) mobileLocked.hidden = isAdmin;
    if (mobileUnlocked) mobileUnlocked.hidden = !isAdmin;

    $$('[data-admin-entry="true"]').forEach((el) => {
      el.dataset.view = isAdmin ? 'dashboard' : 'admin-login';
      if (el.closest('#mobile-admin-locked')) el.textContent = 'Acesso ADM (exemplo)';
      else el.textContent = isAdmin ? 'Gestão (ADM)' : 'Gestão';
    });

    const label = $('#admin-mode-label');
    if (label) label.textContent = isAdmin ? 'Modo administrativo (exemplo) ativo' : 'Menu do aluno ativo';
  }

  function enterAdmin(target) {
    isAdmin = true;
    sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
    syncAdminUI();
    const destination =
      target && ADMIN_VIEWS.has(target) ? target : pendingAdminView && ADMIN_VIEWS.has(pendingAdminView) ? pendingAdminView : 'dashboard';
    pendingAdminView = null;
    const form = $('#admin-login-form');
    if (form) form.reset();
    setFieldError('err-admin-login', '');
    navigateTo(destination);
    showToast('Acesso administrativo de exemplo liberado.');
  }

  function exitAdmin() {
    isAdmin = false;
    pendingAdminView = null;
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    syncAdminUI();
    closeMobileMenu();
    if (ADMIN_VIEWS.has(currentView) || currentView === 'admin-login') navigateTo('area-aluno');
    showToast('Modo administrativo encerrado.');
  }

  function navigateTo(viewId) {
    if (!VIEW_LABELS[viewId]) return;

    if (ADMIN_VIEWS.has(viewId) && !isAdmin) {
      pendingAdminView = viewId;
      showToast('Área exclusiva da administração. Use o acesso exemplo para entrar.', 'warning');
      viewId = 'admin-login';
    } else if (viewId === 'admin-login' && isAdmin) {
      viewId = 'dashboard';
    }

    currentView = viewId;

    $$('.view-section').forEach((section) => {
      const active = section.id === 'view-' + viewId;
      section.hidden = !active;
    });

    const isAdminRoute = ADMIN_VIEWS.has(viewId) || viewId === 'admin-login';
    $$('.nav-item').forEach((button) => {
      if (button.hasAttribute('data-admin-entry')) button.classList.toggle('is-active', isAdminRoute);
      else button.classList.toggle('is-active', button.dataset.view === viewId);
    });

    closeMobileMenu();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openMobileMenu() {
    $('#mobile-nav-drawer').hidden = false;
    $('#sidebar-backdrop').hidden = false;
    $('#mobile-menu-btn').setAttribute('aria-expanded', 'true');
  }

  function closeMobileMenu() {
    const drawer = $('#mobile-nav-drawer');
    const backdrop = $('#sidebar-backdrop');
    const button = $('#mobile-menu-btn');
    if (drawer) drawer.hidden = true;
    if (backdrop) backdrop.hidden = true;
    if (button) button.setAttribute('aria-expanded', 'false');
  }

  function renderCurrentView() {
    const renderers = {
      dashboard: renderDashboard,
      mapa: initOrRefreshMap,
      rotas: renderRoutesView,
      veiculos: renderVehiclesView,
      motoristas: renderDriversView,
      alunos: renderStudentsView,
      escolas: renderSchoolsView,
      'area-motorista': renderDriverArea,
      'area-aluno': renderStudentArea,
      relatorios: renderReports,
      configuracoes: renderSettings,
    };
    if (renderers[currentView]) renderers[currentView]();
  }

  function filterOptionsHtml(items, selected, placeholder) {
    const current = selected || 'all';
    let html = '<option value="all"' + (current === 'all' ? ' selected' : '') + '>' + escapeHtml(placeholder) + '</option>';
    items.forEach((item) => {
      html +=
        '<option value="' +
        escapeHtml(item.value) +
        '"' +
        (String(item.value) === String(current) ? ' selected' : '') +
        '>' +
        escapeHtml(item.label) +
        '</option>';
    });
    return html;
  }

  function optionsHtml(items, selected, placeholder) {
    let html = placeholder ? '<option value="">' + escapeHtml(placeholder) + '</option>' : '';
    items.forEach((item) => {
      html +=
        '<option value="' +
        escapeHtml(item.value) +
        '"' +
        (String(item.value) === String(selected) ? ' selected' : '') +
        '>' +
        escapeHtml(item.label) +
        '</option>';
    });
    return html;
  }

  function vehicleOptions(selected) {
    return state.vehicles.map((vehicle) => ({
      value: vehicle.id,
      label: vehicle.code + ' · ' + vehicle.plate + ' — ' + vehicle.capacity + ' lugares',
    }));
  }

  // ==================== 7. PAINEL GERAL ====================
  function renderDashboard() {
    const activeRoutes = state.routes.filter((route) => route.status === 'Ativa').length;
    const operating = state.vehicles.filter((v) => v.status === 'Em operação').length;
    const available = state.vehicles.filter((v) => v.status === 'Disponível').length;
    const maintenance = state.vehicles.filter((v) => v.status === 'Em manutenção').length;

    const kpis = [
      { label: 'Alunos', value: state.students.length, caption: 'Cadastros fictícios vinculados', icon: ICONS.students, tone: 'is-amber' },
      { label: 'Rotas', value: state.routes.length, caption: activeRoutes + ' ativas neste momento', icon: ICONS.routes, tone: '' },
      { label: 'Veículos', value: state.vehicles.length, caption: operating + ' em operação · ' + available + ' disponíveis', icon: ICONS.buses, tone: 'is-green' },
      { label: 'Escolas', value: state.schools.length, caption: state.schools.filter((s) => s.status === 'Ativa').length + ' unidades ativas', icon: ICONS.schools, tone: 'is-sky' },
      { label: 'Motoristas', value: state.drivers.length, caption: state.drivers.filter((d) => d.status === 'Ativo').length + ' ativos no cadastro', icon: ICONS.drivers, tone: 'is-violet' },
    ];

    $('#dashboard-kpis').innerHTML = kpis
      .map(
        (kpi) =>
          '<article class="kpi-card">' +
          '<div class="kpi-top"><span class="kpi-label">' + escapeHtml(kpi.label) + '</span>' +
          '<span class="kpi-icon ' + kpi.tone + '">' + kpi.icon + '</span></div>' +
          '<span class="kpi-value">' + kpi.value + '</span>' +
          '<span class="kpi-caption">' + escapeHtml(kpi.caption) + '</span></article>'
      )
      .join('');

    $('#vehicles-summary-meta').textContent = operating + ' em operação · ' + available + ' disponíveis · ' + maintenance + ' em manutenção';

    const vehiclesContainer = $('#dashboard-vehicles-list');
    if (state.vehicles.length === 0) {
      vehiclesContainer.innerHTML = emptyState('Nenhum veículo cadastrado', 'Cadastre a frota para acompanhar a situação dos ônibus escolares.');
    } else {
      vehiclesContainer.innerHTML =
        '<table class="data-table"><thead><tr><th>Veículo</th><th>Motorista</th><th>Rota</th><th>Ocupação</th><th>Situação</th></tr></thead><tbody>' +
        state.vehicles
          .map((vehicle) => {
            const driver = getDriver(vehicle.driverId);
            const route = state.routes.find((r) => r.vehicleId === vehicle.id);
            const occupancy = route ? routeOccupancy(route) : { total: 0, capacity: vehicle.capacity, percent: 0 };
            return (
              '<tr>' +
              '<td><span class="cell-title font-mono">' + escapeHtml(vehicle.code) + '</span><span class="cell-sub font-mono">' + escapeHtml(vehicle.plate) + '</span></td>' +
              '<td>' + escapeHtml(driver ? driver.name : '—') + '</td>' +
              '<td>' + (route ? '<span class="badge badge-blue">' + escapeHtml(route.code) + '</span>' : '<span class="cell-sub">Sem rota</span>') + '</td>' +
              '<td class="num-col">' + occupancy.total + '/' + occupancy.capacity + '</td>' +
              '<td>' + statusHtml(vehicle.status) + '</td>' +
              '</tr>'
            );
          })
          .join('') +
        '</tbody></table>';
    }

    const occupancyContainer = $('#dashboard-occupancy');
    if (state.routes.length === 0) {
      occupancyContainer.innerHTML = emptyState('Sem rotas cadastradas', 'Cadastre uma rota para visualizar a ocupação dos veículos.');
    } else {
      const max = Math.max.apply(null, state.routes.map((route) => routeStudents(route.id).length).concat([1]));
      occupancyContainer.innerHTML = state.routes
        .map((route) => {
          const data = routeOccupancy(route);
          const width = Math.round((data.total / max) * 100);
          return (
            '<div class="report-bar-row" style="grid-template-columns: 74px minmax(0, 1fr) 56px">' +
            '<span class="font-mono" style="font-size: 0.78rem; color: #46566d">' + escapeHtml(route.code) + '</span>' +
            '<div class="report-bar-track" title="' + data.total + ' de ' + data.capacity + ' lugares"><div class="report-bar-fill" style="width:' + width + '%; background: linear-gradient(90deg, ' + route.color + ', #4fd1f9)"></div></div>' +
            '<span class="report-bar-value">' + data.total + '/' + data.capacity + '</span>' +
            '</div>'
          );
        })
        .join('') +
        '<p class="panel-meta" style="margin-top: 12px">A ocupação considera os alunos vinculados à rota em relação à capacidade do veículo.</p>';
    }

    const activityList = $('#dashboard-activity-list');
    if (state.activities.length === 0) {
      activityList.innerHTML = '<li class="activity-item"><span class="activity-meta">Nenhuma atividade registrada ainda.</span></li>';
    } else {
      activityList.innerHTML = state.activities
        .slice(0, 6)
        .map(
          (activity) =>
            '<li class="activity-item"><span class="activity-text">' +
            escapeHtml(activity.text) +
            '</span><span class="activity-meta">' +
            escapeHtml(activity.time) +
            '</span></li>'
        )
        .join('');
    }
  }

  // ==================== 8. ROTAS ====================
  function renderRoutesView() {
    $('#route-driver-id').innerHTML = optionsHtml(
      state.drivers.map((driver) => ({ value: driver.id, label: driver.name + ' · CNH ' + driver.cnhCategory })),
      $('#route-driver-id').value,
      'Sem motorista definido'
    );
    $('#route-vehicle-id').innerHTML = optionsHtml(vehicleOptions(), $('#route-vehicle-id').value, 'Selecione um veículo');
    renderDraftStops();
    renderRoutesTable();
  }

  function renderDraftStops() {
    const list = $('#route-stops-draft-list');
    if (!draftStops.length) {
      list.innerHTML = '<li class="stop-draft-item"><span class="cell-sub">Nenhuma parada adicionada. Inclua pelo menos dois pontos.</span></li>';
      return;
    }
    list.innerHTML = draftStops
      .map(
        (stop, index) =>
          '<li class="stop-draft-item"><div class="stop-draft-info">' +
          '<span class="stop-order-num">' + (index + 1) + '</span>' +
          '<strong>' + escapeHtml(stop.name) + '</strong>' +
          '<span class="cell-sub">' + escapeHtml(stop.bairro || 'Bairro não informado') + '</span>' +
          '<span class="font-mono cell-sub">' + Number(stop.lat).toFixed(4) + ', ' + Number(stop.lng).toFixed(4) + '</span>' +
          '</div><div class="row-actions">' +
          '<button type="button" class="row-action" data-action="stop-up" data-index="' + index + '" title="Mover para cima" aria-label="Mover parada para cima">↑</button>' +
          '<button type="button" class="row-action" data-action="stop-down" data-index="' + index + '" title="Mover para baixo" aria-label="Mover parada para baixo">↓</button>' +
          '<button type="button" class="row-action is-danger" data-action="stop-remove" data-index="' + index + '" title="Remover parada" aria-label="Remover parada">' +
          '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>' +
          '</button></div></li>'
      )
      .join('');
  }

  function renderRoutesTable() {
    const term = ($('#route-search-input').value || '').toLowerCase();
    const status = $('#route-status-filter').value || 'all';
    const filtered = state.routes.filter((route) => {
      const matchesTerm =
        !term ||
        (route.code + ' ' + route.name + ' ' + route.origin + ' ' + route.destination).toLowerCase().includes(term) ||
        (route.stops || []).some((stop) => (stop.bairro || '').toLowerCase().includes(term));
      return matchesTerm && (status === 'all' || route.status === status);
    });

    $('#routes-count-meta').textContent =
      state.routes.length + ' rota' + (state.routes.length === 1 ? '' : 's') + ' registrada' + (state.routes.length === 1 ? '' : 's') +
      (filtered.length !== state.routes.length ? ' · ' + filtered.length + ' exibida(s)' : '');

    const container = $('#routes-table-container');
    if (filtered.length === 0) {
      container.innerHTML = emptyState('Nenhuma rota encontrada', state.routes.length ? 'Ajuste a busca ou o filtro de situação.' : 'Cadastre a primeira rota escolar no formulário acima.');
      return;
    }

    container.innerHTML =
      '<table class="data-table"><thead><tr><th>Rota</th><th>Turno</th><th>Trajeto</th><th>Motorista / veículo</th><th>Paradas</th><th>Alunos</th><th>Situação</th><th>Ações</th></tr></thead><tbody>' +
      filtered
        .map((route) => {
          const driver = getDriver(route.driverId);
          const vehicle = getVehicle(route.vehicleId);
          return (
            '<tr>' +
            '<td><div class="cell-primary"><span class="cell-avatar" style="background:' + route.color + '1a; color:' + route.color + '">' + escapeHtml(route.code.slice(-2)) + '</span>' +
            '<span><span class="cell-title">' + escapeHtml(route.code) + '</span><span class="cell-sub">' + escapeHtml(route.name) + '</span></span></div></td>' +
            '<td><span class="badge badge-gray">' + escapeHtml(route.shift) + '</span></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(route.origin) + '</span><span class="cell-sub">→ ' + escapeHtml(route.destination) + '</span></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(driver ? driver.name : 'Sem motorista') + '</span><span class="cell-sub font-mono">' + escapeHtml(vehicle ? vehicleLabel(vehicle) : 'Sem veículo') + '</span></td>' +
            '<td class="num-col">' + (route.stops || []).length + '</td>' +
            '<td class="num-col">' + routeStudents(route.id).length + '</td>' +
            '<td>' + statusHtml(route.status) + '</td>' +
            '<td><div class="row-actions">' +
            '<button type="button" class="row-action" data-action="route-edit" data-id="' + route.id + '" title="Editar rota" aria-label="Editar rota"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg></button>' +
            '<button type="button" class="row-action" data-action="route-map" data-id="' + route.id + '" title="Ver no mapa" aria-label="Ver rota no mapa"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 20 3 17V4l6 3 6-3 6 3v13l-6-3-6 3Z"/><path d="M9 7v13M15 4v13"/></svg></button>' +
            '<button type="button" class="row-action" data-action="route-students" data-id="' + route.id + '" title="Alunos da rota" aria-label="Ver alunos da rota"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 11h5M18.5 8.5v5"/></svg></button>' +
            '<button type="button" class="row-action is-danger" data-action="route-delete" data-id="' + route.id + '" title="Excluir rota" aria-label="Excluir rota"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' +
            '</div></td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
  }

  function resetRouteForm() {
    $('#route-form').reset();
    $('#route-id').value = '';
    $('#route-color').value = '#1d4ed8';
    $('#route-shift').value = 'Manhã';
    $('#route-status').value = 'Ativa';
    $('#route-vehicle-id').value = '';
    $('#route-driver-id').value = '';
    $('#route-form-title').textContent = 'Cadastrar nova rota';
    $('#route-submit-btn').textContent = 'Salvar rota';
    $('#route-cancel-btn').hidden = true;
    draftStops = [];
    clearFieldErrors($('#route-form'));
    renderDraftStops();
  }

  function editRoute(id) {
    const route = getRoute(id);
    if (!route) return;
    navigateTo('rotas');
    $('#route-id').value = route.id;
    $('#route-code').value = route.code;
    $('#route-name').value = route.name;
    $('#route-shift').value = route.shift;
    $('#route-origin').value = route.origin;
    $('#route-destination').value = route.destination;
    $('#route-status').value = route.status;
    $('#route-color').value = route.color;
    $('#route-driver-id').innerHTML = optionsHtml(
      state.drivers.map((d) => ({ value: d.id, label: d.name })),
      route.driverId,
      'Sem motorista definido'
    );
    $('#route-vehicle-id').innerHTML = optionsHtml(vehicleOptions(), route.vehicleId, 'Selecione um veículo');
    draftStops = (route.stops || []).map((stop) => Object.assign({}, stop));
    $('#route-form-title').textContent = 'Editar rota ' + route.code;
    $('#route-submit-btn').textContent = 'Salvar alterações';
    $('#route-cancel-btn').hidden = false;
    renderDraftStops();
    $('#route-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#route-code').focus({ preventScroll: true });
  }

  // ==================== 9. VEÍCULOS ====================
  function renderVehiclesView() {
    $('#vehicle-driver-id').innerHTML = optionsHtml(
      state.drivers.map((driver) => ({ value: driver.id, label: driver.name })),
      $('#vehicle-driver-id').value,
      'Sem motorista definido'
    );
    renderVehiclesTable();
  }

  function renderVehiclesTable() {
    const term = ($('#vehicle-search-input').value || '').toLowerCase();
    const status = $('#vehicle-status-filter').value || 'all';
    const filtered = state.vehicles.filter((vehicle) => {
      const haystack = (vehicle.code + ' ' + vehicle.plate + ' ' + vehicle.model).toLowerCase();
      return (!term || haystack.includes(term)) && (status === 'all' || vehicle.status === status);
    });

    $('#vehicles-count-meta').textContent =
      state.vehicles.length + ' veículo' + (state.vehicles.length === 1 ? '' : 's') + ' na frota' +
      (filtered.length !== state.vehicles.length ? ' · ' + filtered.length + ' exibido(s)' : '');

    const container = $('#vehicles-table-container');
    if (filtered.length === 0) {
      container.innerHTML = emptyState('Nenhum veículo encontrado', 'Ajuste a busca ou cadastre um novo veículo no formulário acima.');
      return;
    }

    container.innerHTML =
      '<table class="data-table"><thead><tr><th>Veículo</th><th>Modelo / ano</th><th>Capacidade</th><th>Vistoria</th><th>Motorista / rota</th><th>Situação</th><th>Ações</th></tr></thead><tbody>' +
      filtered
        .map((vehicle) => {
          const driver = getDriver(vehicle.driverId);
          const route = state.routes.find((r) => r.vehicleId === vehicle.id);
          const expired = isExpired(vehicle.inspection);
          const days = daysUntil(vehicle.inspection);
          return (
            '<tr>' +
            '<td><div class="cell-primary"><span class="cell-avatar is-amber">' + escapeHtml(vehicle.code.slice(-2)) + '</span>' +
            '<span><span class="cell-title font-mono">' + escapeHtml(vehicle.code) + '</span><span class="cell-sub font-mono">' + escapeHtml(vehicle.plate) + '</span></span></div></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(vehicle.model) + '</span><span class="cell-sub">' + escapeHtml(String(vehicle.year)) + '</span></td>' +
            '<td class="num-col">' + vehicle.capacity + '</td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + formatDate(vehicle.inspection) + '</span><span class="cell-sub">' +
            (expired ? '<span class="status-danger">Vistoria vencida</span>' : days !== null && days <= 45 ? '<span class="status-warning">Vence em ' + days + ' dias</span>' : 'Em dia') +
            '</span></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(driver ? driver.name : 'Sem motorista') + '</span><span class="cell-sub">' + (route ? escapeHtml(route.code + ' · ' + route.shift) : 'Sem rota') + '</span></td>' +
            '<td>' + statusHtml(vehicle.status) + '</td>' +
            '<td><div class="row-actions">' +
            '<button type="button" class="row-action" data-action="vehicle-edit" data-id="' + vehicle.id + '" title="Editar veículo" aria-label="Editar veículo"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg></button>' +
            '<button type="button" class="row-action" data-action="vehicle-detail" data-id="' + vehicle.id + '" title="Ficha do veículo" aria-label="Ver ficha do veículo"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button>' +
            '<button type="button" class="row-action is-danger" data-action="vehicle-delete" data-id="' + vehicle.id + '" title="Excluir veículo" aria-label="Excluir veículo"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' +
            '</div></td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
  }

  function resetVehicleForm() {
    $('#vehicle-form').reset();
    $('#vehicle-id').value = '';
    $('#vehicle-status').value = 'Em operação';
    $('#vehicle-form-title').textContent = 'Cadastrar veículo';
    $('#vehicle-submit-btn').textContent = 'Salvar veículo';
    $('#vehicle-cancel-btn').hidden = true;
    clearFieldErrors($('#vehicle-form'));
  }

  function editVehicle(id) {
    const vehicle = getVehicle(id);
    if (!vehicle) return;
    navigateTo('veiculos');
    $('#vehicle-id').value = vehicle.id;
    $('#vehicle-code').value = vehicle.code;
    $('#vehicle-plate').value = vehicle.plate;
    $('#vehicle-model').value = vehicle.model;
    $('#vehicle-year').value = vehicle.year;
    $('#vehicle-capacity').value = vehicle.capacity;
    $('#vehicle-inspection').value = vehicle.inspection;
    $('#vehicle-status').value = vehicle.status;
    $('#vehicle-driver-id').innerHTML = optionsHtml(
      state.drivers.map((d) => ({ value: d.id, label: d.name })),
      vehicle.driverId,
      'Sem motorista definido'
    );
    $('#vehicle-form-title').textContent = 'Editar veículo ' + vehicle.code;
    $('#vehicle-submit-btn').textContent = 'Salvar alterações';
    $('#vehicle-cancel-btn').hidden = false;
    $('#vehicle-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#vehicle-code').focus({ preventScroll: true });
  }

  // ==================== 10. MOTORISTAS ====================
  function renderDriversView() {
    $('#driver-vehicle-id').innerHTML = optionsHtml(vehicleOptions(), $('#driver-vehicle-id').value, 'Sem veículo definido');
    $('#driver-route-id').innerHTML = optionsHtml(
      state.routes.map((route) => ({ value: route.id, label: route.code + ' — ' + route.name })),
      $('#driver-route-id').value,
      'Sem rota vinculada'
    );
    renderDriversTable();
  }

  function renderDriversTable() {
    const term = ($('#driver-search-input').value || '').toLowerCase();
    const status = $('#driver-status-filter').value || 'all';
    const filtered = state.drivers.filter((driver) => {
      const vehicle = getVehicle(driver.vehicleId);
      const haystack = (driver.name + ' ' + driver.cpf + ' ' + (vehicle ? vehicle.code + ' ' + vehicle.plate : '')).toLowerCase();
      return (!term || haystack.includes(term)) && (status === 'all' || driver.status === status);
    });

    $('#drivers-count-meta').textContent =
      state.drivers.length + ' motorista' + (state.drivers.length === 1 ? '' : 's') + ' cadastrado' + (state.drivers.length === 1 ? '' : 's') +
      (filtered.length !== state.drivers.length ? ' · ' + filtered.length + ' exibido(s)' : '');

    const container = $('#drivers-table-container');
    if (filtered.length === 0) {
      container.innerHTML = emptyState('Nenhum motorista encontrado', 'Ajuste a busca ou cadastre um novo condutor no formulário acima.');
      return;
    }

    container.innerHTML =
      '<table class="data-table"><thead><tr><th>Motorista</th><th>Contato</th><th>CNH</th><th>Veículo</th><th>Rota</th><th>Situação</th><th>Ações</th></tr></thead><tbody>' +
      filtered
        .map((driver) => {
          const vehicle = getVehicle(driver.vehicleId);
          const route = getRoute(driver.routeId);
          const expired = isExpired(driver.cnhValidity);
          return (
            '<tr>' +
            '<td><div class="cell-primary"><span class="cell-avatar">' + escapeHtml(initials(driver.name)) + '</span>' +
            '<span><span class="cell-title">' + escapeHtml(driver.name) + '</span><span class="cell-sub font-mono">' + escapeHtml(driver.cpf) + '</span></span></div></td>' +
            '<td class="font-mono" style="font-size: 0.82rem">' + escapeHtml(driver.phone) + '</td>' +
            '<td><span class="cell-title font-mono" style="font-weight: 500">' + escapeHtml(driver.cnh) + ' · ' + escapeHtml(driver.cnhCategory) + '</span>' +
            '<span class="cell-sub ' + (expired ? 'status-danger' : '') + '">' + (expired ? 'CNH vencida em ' : 'Válida até ') + formatDate(driver.cnhValidity) + '</span></td>' +
            '<td><span class="cell-title font-mono" style="font-weight: 500">' + escapeHtml(vehicle ? vehicle.code : '—') + '</span><span class="cell-sub font-mono">' + escapeHtml(vehicle ? vehicle.plate : 'Sem veículo') + '</span></td>' +
            '<td>' + (route ? '<span class="badge badge-blue">' + escapeHtml(route.code) + '</span>' : '<span class="cell-sub">Sem rota</span>') + '</td>' +
            '<td>' + statusHtml(driver.status) + '</td>' +
            '<td><div class="row-actions">' +
            '<button type="button" class="row-action" data-action="driver-edit" data-id="' + driver.id + '" title="Editar motorista" aria-label="Editar motorista"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg></button>' +
            '<button type="button" class="row-action" data-action="driver-detail" data-id="' + driver.id + '" title="Ficha do motorista" aria-label="Ver ficha do motorista"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button>' +
            '<button type="button" class="row-action is-danger" data-action="driver-delete" data-id="' + driver.id + '" title="Excluir motorista" aria-label="Excluir motorista"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' +
            '</div></td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
  }

  function resetDriverForm() {
    $('#driver-form').reset();
    $('#driver-id').value = '';
    $('#driver-status').value = 'Ativo';
    $('#driver-cnh-cat').value = 'D';
    $('#driver-form-title').textContent = 'Cadastrar motorista';
    $('#driver-submit-btn').textContent = 'Salvar motorista';
    $('#driver-cancel-btn').hidden = true;
    clearFieldErrors($('#driver-form'));
  }

  function editDriver(id) {
    const driver = getDriver(id);
    if (!driver) return;
    navigateTo('motoristas');
    $('#driver-id').value = driver.id;
    $('#driver-name').value = driver.name;
    $('#driver-cpf').value = driver.cpf;
    $('#driver-phone').value = driver.phone;
    $('#driver-cnh').value = driver.cnh;
    $('#driver-cnh-cat').value = driver.cnhCategory;
    $('#driver-cnh-valid').value = driver.cnhValidity;
    $('#driver-status').value = driver.status;
    $('#driver-vehicle-id').innerHTML = optionsHtml(vehicleOptions(), driver.vehicleId, 'Sem veículo definido');
    $('#driver-route-id').innerHTML = optionsHtml(
      state.routes.map((route) => ({ value: route.id, label: route.code + ' — ' + route.name })),
      driver.routeId,
      'Sem rota vinculada'
    );
    $('#driver-form-title').textContent = 'Editar motorista';
    $('#driver-submit-btn').textContent = 'Salvar alterações';
    $('#driver-cancel-btn').hidden = false;
    $('#driver-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#driver-name').focus({ preventScroll: true });
  }

  // ==================== 11. ALUNOS ====================
  function renderStudentsView() {
    $('#student-school-id').innerHTML = optionsHtml(
      state.schools.map((school) => ({ value: school.id, label: school.name })),
      $('#student-school-id').value,
      'Selecione a escola'
    );
    $('#student-route-id').innerHTML = optionsHtml(
      state.routes.map((route) => ({ value: route.id, label: route.code + ' — ' + route.name })),
      $('#student-route-id').value,
      'Sem rota vinculada'
    );
    $('#student-school-filter').innerHTML = filterOptionsHtml(
      state.schools.map((school) => ({ value: school.id, label: school.name })),
      $('#student-school-filter').value,
      'Todas as escolas'
    );
    $('#student-route-filter').innerHTML = filterOptionsHtml(
      state.routes.map((route) => ({ value: route.id, label: route.code + ' — ' + route.name })),
      $('#student-route-filter').value,
      'Todas as rotas'
    );
    updateStopSuggestions();
    renderStudentsTable();
  }

  function updateStopSuggestions() {
    const route = getRoute($('#student-route-id').value);
    const datalist = $('#student-stop-suggestions');
    datalist.innerHTML = route
      ? (route.stops || []).map((stop) => '<option value="' + escapeHtml(stop.name) + '">' + escapeHtml(stop.bairro) + '</option>').join('')
      : '';
  }

  function renderStudentsTable() {
    const term = ($('#student-search-input').value || '').toLowerCase();
    const schoolFilter = $('#student-school-filter').value || 'all';
    const routeFilter = $('#student-route-filter').value || 'all';
    const filtered = state.students.filter((student) => {
      const school = getSchool(student.schoolId);
      const route = getRoute(student.routeId);
      const haystack = (student.name + ' ' + student.registration + ' ' + student.bairro + ' ' + (school ? school.name : '') + ' ' + (route ? route.code : '')).toLowerCase();
      return (
        (!term || haystack.includes(term)) &&
        (schoolFilter === 'all' || student.schoolId === schoolFilter) &&
        (routeFilter === 'all' || student.routeId === routeFilter)
      );
    });

    $('#students-count-meta').textContent =
      state.students.length + ' aluno' + (state.students.length === 1 ? '' : 's') + ' (fictícios)' +
      (filtered.length !== state.students.length ? ' · ' + filtered.length + ' exibido(s)' : '');

    const container = $('#students-table-container');
    if (filtered.length === 0) {
      container.innerHTML = emptyState('Nenhum aluno encontrado', 'Ajuste os filtros ou cadastre um novo estudante fictício no formulário acima.');
      return;
    }

    container.innerHTML =
      '<table class="data-table"><thead><tr><th>Aluno</th><th>Escola / turma</th><th>Bairro e ponto</th><th>Responsável</th><th>Rota</th><th>Ações</th></tr></thead><tbody>' +
      filtered
        .map((student) => {
          const school = getSchool(student.schoolId);
          const route = getRoute(student.routeId);
          return (
            '<tr>' +
            '<td><div class="cell-primary"><span class="cell-avatar is-amber">' + escapeHtml(initials(student.name)) + '</span>' +
            '<span><span class="cell-title">' + escapeHtml(student.name) + '</span><span class="cell-sub font-mono">' + escapeHtml(student.registration) + '</span></span></div></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(school ? school.name : 'Escola removida') + '</span><span class="cell-sub">' + escapeHtml(student.grade) + '</span></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(student.bairro) + '</span><span class="cell-sub">' + escapeHtml(student.boardingStop) + '</span></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(student.guardian) + '</span><span class="cell-sub font-mono">' + escapeHtml(student.guardianPhone) + '</span></td>' +
            '<td>' + (route ? '<span class="badge badge-blue">' + escapeHtml(route.code) + '</span>' : '<span class="cell-sub">Sem rota</span>') + '</td>' +
            '<td><div class="row-actions">' +
            '<button type="button" class="row-action" data-action="student-detail" data-id="' + student.id + '" title="Ficha do aluno" aria-label="Ver ficha do aluno"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button>' +
            '<button type="button" class="row-action" data-action="student-edit" data-id="' + student.id + '" title="Editar aluno" aria-label="Editar aluno"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg></button>' +
            '<button type="button" class="row-action is-danger" data-action="student-delete" data-id="' + student.id + '" title="Excluir aluno" aria-label="Excluir aluno"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' +
            '</div></td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
  }

  function resetStudentForm() {
    $('#student-form').reset();
    $('#student-id').value = '';
    $('#student-form-title').textContent = 'Cadastrar aluno (fictício)';
    $('#student-submit-btn').textContent = 'Salvar aluno';
    $('#student-cancel-btn').hidden = true;
    clearFieldErrors($('#student-form'));
    updateStopSuggestions();
  }

  function editStudent(id) {
    const student = getStudent(id);
    if (!student) return;
    navigateTo('alunos');
    $('#student-id').value = student.id;
    $('#student-name').value = student.name;
    $('#student-registration').value = student.registration;
    $('#student-school-id').value = student.schoolId;
    $('#student-grade').value = student.grade;
    $('#student-address').value = student.address;
    $('#student-bairro').value = student.bairro;
    $('#student-guardian').value = student.guardian;
    $('#student-guardian-phone').value = student.guardianPhone;
    $('#student-route-id').value = student.routeId;
    updateStopSuggestions();
    $('#student-stop').value = student.boardingStop;
    $('#student-form-title').textContent = 'Editar aluno';
    $('#student-submit-btn').textContent = 'Salvar alterações';
    $('#student-cancel-btn').hidden = false;
    $('#student-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#student-name').focus({ preventScroll: true });
  }

  // ==================== 12. ESCOLAS ====================
  function renderSchoolsView() {
    renderSchoolsTable();
  }

  function renderSchoolsTable() {
    const term = ($('#school-search-input').value || '').toLowerCase();
    const filtered = state.schools.filter(
      (school) => !term || (school.name + ' ' + school.bairro + ' ' + school.address).toLowerCase().includes(term)
    );

    $('#schools-count-meta').textContent =
      state.schools.length + ' escola' + (state.schools.length === 1 ? '' : 's') + ' cadastrada' + (state.schools.length === 1 ? '' : 's') +
      (filtered.length !== state.schools.length ? ' · ' + filtered.length + ' exibida(s)' : '');

    const container = $('#schools-table-container');
    if (filtered.length === 0) {
      container.innerHTML = emptyState('Nenhuma escola encontrada', 'Ajuste a busca ou cadastre uma nova instituição de ensino.');
      return;
    }

    container.innerHTML =
      '<table class="data-table"><thead><tr><th>Escola</th><th>Endereço</th><th>Responsável</th><th>Coordenadas</th><th>Alunos</th><th>Situação</th><th>Ações</th></tr></thead><tbody>' +
      filtered
        .map((school) => {
          const students = state.students.filter((student) => student.schoolId === school.id);
          return (
            '<tr>' +
            '<td><div class="cell-primary"><span class="cell-avatar is-green">' + escapeHtml(initials(school.name)) + '</span>' +
            '<span><span class="cell-title">' + escapeHtml(school.name) + '</span><span class="cell-sub">' + escapeHtml(school.bairro) + '</span></span></div></td>' +
            '<td><span class="cell-title" style="font-weight: 500">' + escapeHtml(school.address) + '</span><span class="cell-sub">' + escapeHtml(school.phone) + '</span></td>' +
            '<td>' + escapeHtml(school.manager) + '</td>' +
            '<td class="font-mono" style="font-size: 0.78rem">' + Number(school.lat).toFixed(4) + '<br />' + Number(school.lng).toFixed(4) + '</td>' +
            '<td class="num-col">' + students.length + '</td>' +
            '<td>' + statusHtml(school.status) + '</td>' +
            '<td><div class="row-actions">' +
            '<button type="button" class="row-action" data-action="school-map" data-id="' + school.id + '" title="Ver no mapa" aria-label="Ver escola no mapa"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 20 3 17V4l6 3 6-3 6 3v13l-6-3-6 3Z"/><path d="M9 7v13M15 4v13"/></svg></button>' +
            '<button type="button" class="row-action" data-action="school-edit" data-id="' + school.id + '" title="Editar escola" aria-label="Editar escola"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4l10-10a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/></svg></button>' +
            '<button type="button" class="row-action is-danger" data-action="school-delete" data-id="' + school.id + '" title="Excluir escola" aria-label="Excluir escola"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button>' +
            '</div></td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
  }

  function resetSchoolForm() {
    $('#school-form').reset();
    $('#school-id').value = '';
    $('#school-status').value = 'Ativa';
    $('#school-form-title').textContent = 'Cadastrar instituição de ensino';
    $('#school-submit-btn').textContent = 'Salvar escola';
    $('#school-cancel-btn').hidden = true;
    clearFieldErrors($('#school-form'));
  }

  function editSchool(id) {
    const school = getSchool(id);
    if (!school) return;
    navigateTo('escolas');
    $('#school-id').value = school.id;
    $('#school-name').value = school.name;
    $('#school-address').value = school.address;
    $('#school-bairro').value = school.bairro;
    $('#school-phone').value = school.phone;
    $('#school-manager').value = school.manager;
    $('#school-status').value = school.status;
    $('#school-lat').value = school.lat;
    $('#school-lng').value = school.lng;
    $('#school-form-title').textContent = 'Editar escola';
    $('#school-submit-btn').textContent = 'Salvar alterações';
    $('#school-cancel-btn').hidden = false;
    $('#school-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#school-name').focus({ preventScroll: true });
  }

  // ==================== 13. MAPA E SIMULAÇÃO ====================
  function populateMapFilters() {
    const select = $('#map-route-filter');
    const previous = select.value || 'all';
    select.innerHTML = '<option value="all">Todas as rotas (' + state.routes.length + ')</option>';
    state.routes.forEach((route) => {
      const option = document.createElement('option');
      option.value = route.id;
      option.textContent = route.code + ' — ' + route.name;
      select.appendChild(option);
    });
    if (Array.prototype.some.call(select.options, (option) => option.value === previous)) select.value = previous;
  }

  function showMapError(detail) {
    $('#map-error-detail').textContent = detail;
    $('#map-error-banner').hidden = false;
    $('#map-loading-state').hidden = true;
  }

  function toggleGoogle(enable) {
    usingGoogle = enable;
    $('#leaflet-map').hidden = enable;
    $('#google-maps-fallback').hidden = !enable;
    $('#map-loading-state').hidden = true;
    $('#map-switch-provider-btn').textContent = enable ? 'Usar Leaflet / OpenStreetMap' : 'Usar Google Maps';
    if (!enable) initOrRefreshMap();
  }

  function focusGoogle(lat, lng, label) {
    toggleGoogle(true);
    const query = encodeURIComponent(lat + ',' + lng + ' (' + label + ')');
    $('#gmaps-iframe').src = 'https://maps.google.com/maps?q=' + query + '&z=15&output=embed';
  }

  function initOrRefreshMap(focus) {
    populateMapFilters();
    renderFleetPanel();
    renderSchedulesTable();

    if (usingGoogle) {
      toggleGoogle(true);
      if (focus && focus.lat) focusGoogle(focus.lat, focus.lng, focus.label || 'Arcoverde-PE');
      return;
    }

    $('#google-maps-fallback').hidden = true;
    $('#leaflet-map').hidden = false;

    if (typeof window.L === 'undefined') {
      showMapError('A biblioteca Leaflet não pôde ser carregada. Utilize a visualização alternativa pelo Google Maps.');
      return;
    }

    if (!map) {
      try {
        map = window.L.map('leaflet-map', { zoomControl: true }).setView(ARCOVERDE_CENTER, 14);
        const tiles = window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap · ÔnibusRota Escolar (simulação)',
        });
        tiles.on('load', function () {
          $('#map-loading-state').hidden = true;
          $('#map-error-banner').hidden = true;
        });
        tiles.on('tileerror', function () {
          tileErrors += 1;
          if (tileErrors >= 5) showMapError('Instabilidade ao carregar os blocos do OpenStreetMap. Você pode usar o Google Maps.');
        });
        tiles.addTo(map);
        mapLayers.routes = window.L.layerGroup().addTo(map);
        mapLayers.stops = window.L.layerGroup().addTo(map);
        mapLayers.schools = window.L.layerGroup().addTo(map);
        mapLayers.buses = window.L.layerGroup().addTo(map);
        window.setTimeout(function () {
          $('#map-loading-state').hidden = true;
        }, 1600);
      } catch (error) {
        showMapError('Erro ao inicializar o mapa interativo. Utilize a alternativa pelo Google Maps.');
        return;
      }
    } else {
      $('#map-loading-state').hidden = true;
      window.setTimeout(function () {
        map.invalidateSize();
      }, 80);
    }

    drawMapEntities();

    if (focus && focus.lat) {
      map.setView([focus.lat, focus.lng], 16);
      window.L.popup()
        .setLatLng([focus.lat, focus.lng])
        .setContent('<strong>' + escapeHtml(focus.label || 'Arcoverde-PE') + '</strong>')
        .openOn(map);
    }
  }

  function drawMapEntities() {
    if (!map) return;
    const L = window.L;
    const filter = $('#map-route-filter') ? $('#map-route-filter').value : 'all';
    const routes = state.routes.filter((route) => filter === 'all' || route.id === filter);
    const showSchools = $('#layer-schools').checked;
    const showStops = $('#layer-stops').checked;
    const showBuses = $('#layer-buses').checked;

    mapLayers.routes.clearLayers();
    mapLayers.stops.clearLayers();
    mapLayers.schools.clearLayers();
    mapLayers.buses.clearLayers();
    busMarkers = {};

    routes.forEach((route) => {
      if (!route.stops || route.stops.length < 2) return;
      const coords = route.stops.map((stop) => [stop.lat, stop.lng]);
      L.polyline(coords, {
        color: route.color,
        weight: 4,
        opacity: route.status === 'Suspensa' ? 0.35 : 0.8,
        dashArray: route.status === 'Planejada' ? '8 6' : null,
      })
        .bindPopup(
          '<span class="map-popup-title">' + escapeHtml(route.code) + ' · ' + escapeHtml(route.name) + '</span>' +
            '<span class="map-popup-meta">' + escapeHtml(route.shift) + ' · ' + escapeHtml(route.status) + ' · ' + route.stops.length + ' paradas</span>'
        )
        .addTo(mapLayers.routes);

      if (showStops) {
        route.stops.forEach((stop, index) => {
          L.marker([stop.lat, stop.lng], {
            icon: L.divIcon({ className: '', html: '<div class="leaflet-stop-marker"></div>', iconSize: [13, 13], iconAnchor: [6, 6] }),
          })
            .bindPopup(
              '<span class="map-popup-title">Parada ' + (index + 1) + ' · ' + escapeHtml(stop.name) + '</span>' +
                '<span class="map-popup-meta">' + escapeHtml(stop.bairro) + ' · rota ' + escapeHtml(route.code) + '</span>'
            )
            .addTo(mapLayers.stops);
        });
      }

      if (showBuses && route.status !== 'Suspensa') {
        const position = getSimPosition(route);
        if (position) {
          const number = studentBusNumber(route);
          const marker = L.marker([position.lat, position.lng], {
            icon: L.divIcon({
              className: '',
              html: '<div class="leaflet-bus-marker">' + escapeHtml(route.code) + ' · Nº ' + escapeHtml(number) + '</div>',
              iconSize: [96, 24],
              iconAnchor: [48, 12],
            }),
            zIndexOffset: 500,
          })
            .bindPopup(busPopup(route))
            .addTo(mapLayers.buses);
          marker.on('click', function () {
            followingRouteId = route.id;
            renderFleetPanel();
          });
          busMarkers[route.id] = marker;
        }
      }
    });

    if (showSchools) {
      state.schools.forEach((school) => {
        L.marker([school.lat, school.lng], {
          icon: L.divIcon({
            className: '',
            html:
              '<div class="leaflet-school-marker"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21V9l9-5 9 5v12"/><path d="M9 21v-6h6v6M3 21h18"/></svg></div>',
            iconSize: [30, 30],
            iconAnchor: [15, 15],
          }),
        })
          .bindPopup(
            '<span class="map-popup-title">' + escapeHtml(school.name) + '</span>' +
              '<span class="map-popup-meta">' + escapeHtml(school.bairro) + ' · ' + escapeHtml(school.phone) + '</span>'
          )
          .addTo(mapLayers.schools);
      });
    }
  }

  function busPopup(route) {
    const driver = getDriver(route.driverId);
    const vehicle = getVehicle(route.vehicleId);
    const occupancy = routeOccupancy(route);
    return (
      '<span class="map-popup-title">Ônibus Nº ' + escapeHtml(studentBusNumber(route)) + ' · ' + escapeHtml(route.code) + '</span>' +
      '<span class="map-popup-meta">' + escapeHtml(route.name) + '</span><br />' +
      'Motorista: ' + escapeHtml(driver ? driver.name : 'não definido') + '<br />' +
      'Veículo: ' + escapeHtml(vehicle ? vehicleLabel(vehicle) : 'não definido') + '<br />' +
      'Ocupação: ' + occupancy.total + '/' + occupancy.capacity + ' lugares'
    );
  }

  function ensureSim(route) {
    if (!route || !route.stops || route.stops.length < 2) return;
    if (!sim[route.id]) {
      sim[route.id] = { seg: 0, t: 0.08, dir: 1 };
    }
  }

  function stepSimulation(deltaSeconds) {
    state.routes.forEach((route) => {
      if (route.status === 'Suspensa' || !route.stops || route.stops.length < 2) return;
      ensureSim(route);
      const current = sim[route.id];
      const segments = route.stops.length - 1;
      const from = route.stops[current.seg];
      const to = route.stops[current.seg + 1];
      const distanceKm = Math.max(0.15, haversine(from.lat, from.lng, to.lat, to.lng) / 1000);
      const speed = (SIM_BASE_SPEED * simSpeed) / distanceKm;
      current.t += deltaSeconds * speed;
      if (current.t >= 1) {
        current.t = 0;
        current.seg += 1;
        if (current.seg >= segments) {
          current.seg = 0;
          current.t = 0;
        }
      }
    });
  }

  function updateBusMarkers() {
    if (!map) return;
    Object.keys(busMarkers).forEach((routeId) => {
      const route = getRoute(routeId);
      const marker = busMarkers[routeId];
      if (!route || !marker) return;
      const position = getSimPosition(route);
      if (position) marker.setLatLng([position.lat, position.lng]);
    });
  }

  function simulationFrame(timestamp) {
    rafId = window.requestAnimationFrame(simulationFrame);
    if (!lastFrame) lastFrame = timestamp;
    const delta = Math.min(0.12, (timestamp - lastFrame) / 1000);
    lastFrame = timestamp;
    if (!simRunning || document.hidden) return;
    stepSimulation(delta);
    updateBusMarkers();
    if (currentView === 'area-aluno') updateStudentLive(delta);
  }

  function setSimSpeed(value, notify) {
    simSpeed = Number(value) || 1;
    state.settings.simSpeed = simSpeed;
    Storage.save(state);
    $$('.speed-btn').forEach((button) => button.classList.toggle('is-active', Number(button.dataset.simSpeed) === simSpeed));
    const config = $('#cfg-sim-speed');
    if (config) config.value = String(simSpeed);
    if (notify) showToast('Velocidade da simulação: ' + speedLabel(simSpeed) + '.');
  }

  function speedLabel(value) {
    return { 0.25: 'bem lento', 0.5: 'lento', 1: 'normal', 2.5: 'rápido' }[value] || 'normal';
  }

  function renderFleetPanel() {
    const container = $('#map-fleet-cards');
    if (!container) return;
    const activeRoutes = state.routes.filter((route) => route.status !== 'Suspensa' && route.stops && route.stops.length > 1);
    if (!activeRoutes.length) {
      container.innerHTML = '<p class="panel-meta">Nenhuma rota ativa para simular.</p>';
      return;
    }
    container.innerHTML = activeRoutes
      .map((route) => {
        const position = getSimPosition(route);
        const nextIndex = position ? Math.min(route.stops.length, position.seg + 2) : 1;
        const nextStop = route.stops[nextIndex - 1];
        return (
          '<button type="button" class="fleet-focus-btn' + (followingRouteId === route.id ? ' is-following' : '') + '" data-action="fleet-focus" data-id="' + route.id + '">' +
          '<span class="fleet-focus-title"><span>' + escapeHtml(route.code) + ' · Nº ' + escapeHtml(studentBusNumber(route)) + '</span><span class="badge badge-blue">' + escapeHtml(route.shift) + '</span></span>' +
          '<span class="fleet-focus-meta">' + escapeHtml(route.name) + '</span>' +
          '<span class="fleet-focus-meta">Próxima parada: ' + escapeHtml(nextStop ? nextStop.name : '—') + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderSchedulesTable() {
    const container = $('#map-schedules-table');
    if (!container) return;
    if (!state.routes.length) {
      container.innerHTML = emptyState('Sem linhas cadastradas', 'Cadastre rotas para gerar o quadro de horários.');
      return;
    }
    container.innerHTML =
      '<table class="data-table"><thead><tr><th>Linha</th><th>Turno</th><th>Ponto inicial</th><th>Escola / destino</th><th>Paradas</th><th>Ocupação</th><th>Situação</th></tr></thead><tbody>' +
      state.routes
        .map((route) => {
          const occupancy = routeOccupancy(route);
          return (
            '<tr><td><span class="cell-title font-mono">' + escapeHtml(route.code) + '</span><span class="cell-sub">' + escapeHtml(route.name) + '</span></td>' +
            '<td><span class="badge badge-gray">' + escapeHtml(route.shift) + '</span></td>' +
            '<td>' + escapeHtml(route.origin) + '</td>' +
            '<td>' + escapeHtml(route.destination) + '</td>' +
            '<td class="num-col">' + (route.stops || []).length + '</td>' +
            '<td class="num-col">' + occupancy.total + '/' + occupancy.capacity + '</td>' +
            '<td>' + statusHtml(route.status) + '</td></tr>'
          );
        })
        .join('') +
      '</tbody></table>';
  }

  // ==================== 14. ÁREA DO ALUNO ====================
  let studentCtx = null;

  function populateStudentSelects() {
    const settings = state.settings;
    const studentSelect = $('#student-portal-select');
    studentSelect.innerHTML = state.students.length
      ? state.students
          .map(
            (student) =>
              '<option value="' + student.id + '"' + (student.id === settings.selectedStudentId ? ' selected' : '') + '>' +
              escapeHtml(student.name) + ' · ' + escapeHtml(student.registration) + '</option>'
          )
          .join('')
      : '<option value="">Nenhum aluno cadastrado</option>';

    const bairros = getBairros();
    $('#student-bairro-select').innerHTML =
      '<option value="">Usar bairro do aluno</option><option value="all">Todos os bairros</option>' +
      bairros.map((bairro) => '<option value="' + escapeHtml(bairro) + '"' + (settings.studentBairro === bairro ? ' selected' : '') + '>' + escapeHtml(bairro) + '</option>').join('');

    const student = getStudent(settings.selectedStudentId) || state.students[0];
    const bairro = settings.studentBairro || (student ? student.bairro : 'all');
    const routesInBairro = state.routes.filter((route) => route.status !== 'Suspensa' && routePassesBairro(route, bairro));

    $('#student-bus-select').innerHTML = routesInBairro.length
      ? routesInBairro
          .map(
            (route) =>
              '<option value="' + route.id + '"' + (route.id === settings.studentRouteId ? ' selected' : '') + '>Ônibus Nº ' +
              escapeHtml(studentBusNumber(route)) + ' · ' + escapeHtml(route.code) + ' — ' + escapeHtml(route.name) + '</option>'
          )
          .join('')
      : '<option value="">Nenhum ônibus atende este bairro</option>';

    const selectedRoute = getRoute(settings.studentRouteId) || routesInBairro[0] || null;
    const stops = selectedRoute ? selectedRoute.stops || [] : [];
    const activeStop = settings.studentStop || (student ? student.boardingStop : '');
    const stopMatches = stops.some((stop) => stop.name === activeStop);
    $('#student-stop-select').innerHTML = stops.length
      ? stops
          .map((stop, index) => {
            const isSelected = stopMatches ? stop.name === activeStop : index === 0;
            return '<option value="' + escapeHtml(stop.name) + '"' + (isSelected ? ' selected' : '') + '>Ponto ' + (index + 1) + ' · ' +
              escapeHtml(stop.name) + ' (' + escapeHtml(stop.bairro) + ')</option>';
          })
          .join('')
      : '<option value="">Sem pontos nesta rota</option>';
  }

  function buildStudentContext() {
    const settings = state.settings;
    const student = getStudent(settings.selectedStudentId) || state.students[0] || null;
    if (!student) return null;

    const bairro = settings.studentBairro || student.bairro;
    const route = getRoute(settings.studentRouteId) || state.routes.find((r) => r.id === student.routeId) || state.routes.find((r) => routePassesBairro(r, bairro)) || state.routes[0] || null;
    if (!route) return null;

    const stopName = settings.studentStop || student.boardingStop;
    const stopIndex = Math.max(0, (route.stops || []).findIndex((stop) => stop.name === stopName));
    const stop = route.stops[stopIndex] || route.stops[0];
    ensureSim(route);
    const position = getSimPosition(route);
    if (!position) return null;

    const distance = haversine(position.lat, position.lng, stop.lat, stop.lng);
    const eta = Math.max(1, Math.round(distance / ((AVG_BUS_SPEED_KMH * 1000) / 60)));
    const stopUnits = position.progress * (route.stops.length - 1);
    const diff = stopUnits - stopIndex;
    let status = 'A caminho do seu ponto';
    let tone = 'status-success';
    if (diff > 0.12) {
      status = 'Já passou do ponto';
      tone = 'status-danger';
    } else if (Math.abs(diff) <= 0.12) {
      status = 'No seu ponto agora';
      tone = 'status-success';
    }
    const school = getSchool(student.schoolId);
    const driver = getDriver(route.driverId);
    const vehicle = getVehicle(route.vehicleId);

    const alternatives = findAlternatives(route, stop, school);

    return {
      student: student,
      route: route,
      stop: stop,
      stopIndex: stopIndex,
      position: position,
      distance: distance,
      eta: eta,
      status: status,
      tone: tone,
      school: school,
      driver: driver,
      vehicle: vehicle,
      alternatives: alternatives,
      bairro: bairro,
    };
  }

  function findAlternatives(currentRoute, stop, school) {
    const list = [];
    state.routes.forEach((route) => {
      if (route.id === currentRoute.id || route.status === 'Suspensa') return;
      let best = null;
      (route.stops || []).forEach((candidate) => {
        const distance = haversine(stop.lat, stop.lng, candidate.lat, candidate.lng);
        if (!best || distance < best.distance) best = { stop: candidate, distance: distance };
      });
      if (!best || best.distance > 1400) return;
      const sameBairro = (best.stop.bairro || '').toLowerCase() === (stop.bairro || '').toLowerCase();
      const servesSchool = routeServesSchool(route, school);
      list.push({
        route: route,
        stop: best.stop,
        distance: best.distance,
        minutes: Math.max(1, Math.round(best.distance / ((AVG_BUS_SPEED_KMH * 1000) / 60))),
        sameBairro: sameBairro,
        servesSchool: servesSchool,
      });
    });
    return list
      .sort((a, b) => {
        if (a.servesSchool !== b.servesSchool) return a.servesSchool ? -1 : 1;
        return a.distance - b.distance;
      })
      .slice(0, 3);
  }

  function renderStudentArea() {
    if (!state.students.length) {
      $('#student-area-content').innerHTML =
        '<div class="panel">' +
        emptyState('Nenhum aluno cadastrado', 'Entre no acesso administrativo de exemplo e cadastre um aluno fictício para acompanhar o ônibus.') +
        '</div>';
      return;
    }

    populateStudentSelects();
    const ctx = buildStudentContext();
    studentCtx = ctx;
    if (!ctx) {
      $('#student-area-content').innerHTML = '<div class="panel">' + emptyState('Sem rota disponível', 'Cadastre uma rota com pelo menos duas paradas para acompanhar o ônibus.') + '</div>';
      return;
    }

    const progressPercent = Math.round(ctx.position.progress * 100);
    const stopProgress = ((ctx.stopIndex + 1) / ctx.route.stops.length) * 100;

    $('#student-area-content').innerHTML =
      // Coluna principal
      '<div class="panel bus-status-card">' +
      '<div class="bus-status-top">' +
      '<span class="bus-number-chip"><span>' + escapeHtml(studentBusNumber(ctx.route)) + '</span>Ônibus Nº ' + escapeHtml(studentBusNumber(ctx.route)) + '</span>' +
      '<span class="badge badge-gray">' + escapeHtml(ctx.route.code) + ' · ' + escapeHtml(ctx.route.shift) + '</span>' +
      '</div>' +
      '<div>' +
      '<p id="bus-status-label" class="bus-status-headline ' + ctx.tone + '">' + escapeHtml(ctx.status) + '</p>' +
      '<p id="bus-status-sub" class="bus-status-sub">' + escapeHtml(ctx.route.name) + ' · ' + escapeHtml(ctx.route.stops.length) + ' paradas</p>' +
      '</div>' +
      '<div class="bus-progress">' +
      '<div class="bus-progress-labels"><span>Início · ' + escapeHtml(ctx.route.origin) + '</span><span>Destino · ' + escapeHtml(ctx.route.destination) + '</span></div>' +
      '<div class="bus-progress-track" role="progressbar" aria-label="Progresso do ônibus na rota" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progressPercent + '">' +
      '<div id="bus-progress-fill" class="bus-progress-fill" style="width:' + progressPercent + '%"></div></div>' +
      '<div class="bus-progress-labels"><span id="bus-progress-text">' + progressPercent + '% do trajeto percorrido</span><span>Seu ponto: ' + escapeHtml(ctx.stop.name) + '</span></div>' +
      '</div>' +
      '<div class="bus-metrics">' +
      '<div class="bus-metric"><span class="bus-metric-label">Chegada estimada</span><span id="bus-eta" class="bus-metric-value">' + ctx.eta + ' min</span></div>' +
      '<div class="bus-metric"><span class="bus-metric-label">Distância</span><span id="bus-distance" class="bus-metric-value">' + formatDistance(ctx.distance) + '</span></div>' +
      '<div class="bus-metric"><span class="bus-metric-label">Motorista</span><span class="bus-metric-value" style="font-size: 0.82rem">' + escapeHtml(ctx.driver ? ctx.driver.name.split(' ')[0] : '—') + '</span></div>' +
      '</div>' +
      '<div class="form-actions">' +
      '<button type="button" class="btn btn-primary" data-action="student-center-map">Ver no mapa completo</button>' +
      '<button type="button" class="btn btn-secondary" data-action="student-request-alt">' +
      (ctx.status === 'Já passou do ponto' ? 'Solicitar outro ônibus' : 'Tenho outra opção de embarque') +
      '</button>' +
      '</div>' +
      '<p class="panel-meta">Ponto selecionado: <strong>' + escapeHtml(ctx.stop.name) + '</strong> · ' + escapeHtml(ctx.stop.bairro) +
      ' · Escola: ' + escapeHtml(ctx.school ? ctx.school.name : 'não informada') + '</p>' +
      '</div>' +

      // Paradas
      '<div class="panel">' +
      '<div class="panel-header"><h2 class="panel-title">Paradas desta linha</h2><span class="panel-meta">Ordem de passagem</span></div>' +
      '<ul class="stop-timeline" id="student-timeline">' +
      (ctx.route.stops || [])
        .map((stop, index) => {
          const done = index < Math.floor(ctx.position.progress * (ctx.route.stops.length - 1) + 0.001);
          const current = index === Math.floor(ctx.position.progress * (ctx.route.stops.length - 1) + 0.001);
          const target = stop.name === ctx.stop.name;
          return (
            '<li class="stop-timeline-item' + (done ? ' is-done' : '') + (current ? ' is-current' : '') + (target ? ' is-target' : '') + '">' +
            '<span class="stop-timeline-dot" aria-hidden="true"></span>' +
            '<div class="stop-timeline-body"><span class="stop-timeline-name">' + escapeHtml(stop.name) + (target ? ' <span class="badge badge-amber">Seu ponto</span>' : '') + '</span>' +
            '<span class="stop-timeline-meta">Parada ' + (index + 1) + ' · ' + escapeHtml(stop.bairro) + '</span></div></li>'
          );
        })
        .join('') +
      '</ul></div>' +

      // Coluna lateral
      '<div class="student-side">' +
      '<div class="panel">' +
      '<div class="panel-header"><h2 class="panel-title">Mapa do trajeto</h2><span class="panel-meta">Simulado</span></div>' +
      '<div id="student-mini-map" class="mini-map-box" aria-label="Mapa do trajeto do ônibus"></div>' +
      '<p class="map-caption">O marcador amarelo representa o ônibus simulado; o marcador verde, o seu ponto de embarque.</p>' +
      '</div>' +
      '<div class="panel">' +
      '<div class="panel-header"><h2 class="panel-title">Pontos alternativos</h2><span class="panel-meta">Até 1,4 km</span></div>' +
      (ctx.alternatives.length
        ? '<div class="alternative-list">' +
          ctx.alternatives
            .map(
              (alt) =>
                '<div class="alternative-card"><div><strong>Ônibus Nº ' + escapeHtml(studentBusNumber(alt.route)) + ' · ' + escapeHtml(alt.route.code) + '</strong>' +
                '<span>' + escapeHtml(alt.stop.name) + ' · ' + escapeHtml(alt.stop.bairro) + '</span><br />' +
                '<span>' + formatDistance(alt.distance) + ' de você · ~' + alt.minutes + ' min' + (alt.servesSchool ? ' · atende sua escola' : '') + '</span></div>' +
                '<button type="button" class="btn btn-sm btn-secondary" data-action="student-pick-alt" data-id="' + alt.route.id + '" data-stop="' + escapeHtml(alt.stop.name) + '">Usar ponto</button></div>'
            )
            .join('') +
          '</div>'
        : '<p class="panel-meta">Nenhuma outra linha atende a região em até 1,4 km do seu ponto atual.</p>') +
      '</div>' +
      '</div>';

    initMiniMap(ctx);
  }

  function initMiniMap(ctx) {
    if (typeof window.L === 'undefined') return;
    const container = $('#student-mini-map');
    if (!container) return;
    if (miniMap) {
      miniMap.remove();
      miniMap = null;
    }
    miniMap = window.L.map(container, { zoomControl: false, attributionControl: false, scrollWheelZoom: false });
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(miniMap);
    miniLayers = window.L.layerGroup().addTo(miniMap);

    const L = window.L;
    const coords = ctx.route.stops.map((stop) => [stop.lat, stop.lng]);
    L.polyline(coords, { color: ctx.route.color, weight: 4, opacity: 0.85 }).addTo(miniLayers);
    ctx.route.stops.forEach((stop) => {
      L.circleMarker([stop.lat, stop.lng], {
        radius: 5,
        color: '#fff',
        weight: 2,
        fillColor: stop.name === ctx.stop.name ? '#16a34a' : '#0f766e',
        fillOpacity: 1,
      })
        .bindTooltip(escapeHtml(stop.name), { direction: 'top' })
        .addTo(miniLayers);
    });

    miniMarkers.bus = L.marker([ctx.position.lat, ctx.position.lng], {
      icon: L.divIcon({
        className: '',
        html: '<div class="leaflet-bus-marker">Nº ' + escapeHtml(studentBusNumber(ctx.route)) + '</div>',
        iconSize: [64, 24],
        iconAnchor: [32, 12],
      }),
      zIndexOffset: 500,
    }).addTo(miniLayers);

    L.marker([ctx.stop.lat, ctx.stop.lng], {
      icon: L.divIcon({
        className: '',
        html: '<div class="leaflet-stop-marker" style="background:#16a34a; width:16px; height:16px"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      }),
    }).addTo(miniLayers);

    miniMap.fitBounds(L.latLngBounds(coords).pad(0.25));
    window.setTimeout(function () {
      if (miniMap) miniMap.invalidateSize();
    }, 120);
  }

  function updateStudentLive() {
    if (!studentCtx || currentView !== 'area-aluno') return;
    const ctx = buildStudentContext();
    if (!ctx) return;
    studentCtx = ctx;

    const progress = Math.round(ctx.position.progress * 100);
    const fill = $('#bus-progress-fill');
    if (!fill) return;
    fill.style.width = progress + '%';
    const text = $('#bus-progress-text');
    if (text) text.textContent = progress + '% do trajeto percorrido';

    const label = $('#bus-status-label');
    if (label && label.textContent !== ctx.status) {
      label.textContent = ctx.status;
      label.className = 'bus-status-headline ' + ctx.tone;
    }
    const sub = $('#bus-status-sub');
    if (sub) sub.textContent = ctx.route.name + ' · ' + ctx.route.stops.length + ' paradas';

    const eta = $('#bus-eta');
    if (eta) eta.textContent = ctx.eta + ' min';
    const distance = $('#bus-distance');
    if (distance) distance.textContent = formatDistance(ctx.distance);

    if (miniMarkers.bus && miniMap) miniMarkers.bus.setLatLng([ctx.position.lat, ctx.position.lng]);
  }

  function openAlternativeModal() {
    const ctx = studentCtx;
    if (!ctx) return;
    if (!ctx.alternatives.length) {
      openModal({
        title: 'Nenhum ponto alternativo próximo',
        bodyHtml:
          '<p>Não encontramos outra linha ativa com um ponto de embarque em até 1,4 km do seu ponto atual. Você pode aguardar o próximo horário desta mesma linha ou falar com a secretaria da escola.</p>',
      });
      return;
    }
    openModal({
      title: 'Solicitar outro ônibus',
      bodyHtml:
        '<p>Selecione um ponto alternativo para o aluno <strong>' + escapeHtml(ctx.student.name) + '</strong>. A solicitação fica registrada como demonstração e aparece no histórico do sistema.</p>' +
        '<div class="alternative-list" style="margin-top: 14px">' +
        ctx.alternatives
          .map(
            (alt, index) =>
              '<label class="alternative-card" style="cursor: pointer"><div><strong>Ônibus Nº ' + escapeHtml(studentBusNumber(alt.route)) + ' · ' + escapeHtml(alt.route.code) + '</strong>' +
              '<span>' + escapeHtml(alt.stop.name) + ' · ' + escapeHtml(alt.stop.bairro) + '</span><br /><span>' + formatDistance(alt.distance) + ' · ~' + alt.minutes + ' min</span></div>' +
              '<input type="radio" name="alt-route" value="' + index + '"' + (index === 0 ? ' checked' : '') + ' aria-label="Selecionar ' + escapeHtml(alt.route.code) + '" /></label>'
          )
          .join('') +
        '</div>',
      actions: [
        { label: 'Cancelar', variant: 'btn-secondary', onClick: closeModal },
        {
          label: 'Confirmar solicitação',
          variant: 'btn-primary',
          onClick: function () {
            const selected = $('input[name="alt-route"]:checked');
            const index = selected ? Number(selected.value) : 0;
            const alt = ctx.alternatives[index];
            state.boardingRequests.unshift({
              id: uid('req'),
              studentId: ctx.student.id,
              studentName: ctx.student.name,
              routeId: alt.route.id,
              routeCode: alt.route.code,
              stop: alt.stop.name,
              createdAt: new Date().toISOString(),
            });
            state.settings.studentRouteId = alt.route.id;
            state.settings.studentStop = alt.stop.name;
            state.settings.studentBairro = alt.stop.bairro;
            logActivity('Solicitação de embarque alternativo registrada para ' + ctx.student.name + ' (' + alt.route.code + ' · ' + alt.stop.name + ').');
            Storage.save(state);
            closeModal();
            renderStudentArea();
            showToast('Solicitação registrada para ' + ctx.student.name + '.');
          },
        },
      ],
    });
  }

  // ==================== 15. ÁREA DO MOTORISTA ====================
  function getTrip(driverId) {
    if (!state.trips[driverId]) {
      state.trips[driverId] = { status: 'Aguardando início', currentStopIndex: 0, boarded: [] };
    }
    const trip = state.trips[driverId];
    if (!Array.isArray(trip.boarded)) trip.boarded = [];
    return trip;
  }

  function renderDriverArea() {
    const select = $('#driver-session-select');
    if (!state.drivers.length) {
      $('#driver-area-content').innerHTML = '<div class="panel">' + emptyState('Nenhum motorista cadastrado', 'Cadastre um motorista no acesso administrativo para utilizar a área operacional.') + '</div>';
      return;
    }

    const selectedId = state.settings.selectedDriverId;
    select.innerHTML = state.drivers
      .map((driver) => '<option value="' + driver.id + '"' + (driver.id === selectedId ? ' selected' : '') + '>' + escapeHtml(driver.name) + '</option>')
      .join('');

    const driver = getDriver(selectedId) || state.drivers[0];
    const route = getRoute(driver.routeId);
    const vehicle = getVehicle(driver.vehicleId);
    const trip = getTrip(driver.id);

    if (!route || !route.stops || route.stops.length < 2) {
      $('#driver-area-content').innerHTML =
        '<div class="panel">' +
        '<div class="panel-header"><h2 class="panel-title">' + escapeHtml(driver.name) + '</h2><span class="panel-meta">' + escapeHtml(vehicleLabel(vehicle)) + '</span></div>' +
        emptyState('Sem rota vinculada', 'Este motorista ainda não possui uma rota com paradas definidas. Vincule uma rota no cadastro de motoristas.') +
        '</div>';
      return;
    }

    const students = routeStudents(route.id);
    const stops = route.stops;
    const current = Math.min(trip.currentStopIndex || 0, stops.length - 1);
    const progress = Math.round((current / (stops.length - 1)) * 100);
    const position = getSimPosition(route) || { lat: stops[0].lat, lng: stops[0].lng };

    $('#driver-area-content').innerHTML =
      '<div class="panel driver-trip-card">' +
      '<div class="driver-trip-head">' +
      '<div class="driver-trip-route"><span class="route-code-chip">' + escapeHtml(route.code) + '</span>' +
      '<div><span class="cell-title">' + escapeHtml(route.name) + '</span><span class="cell-sub">' + escapeHtml(route.shift) + ' · ' + escapeHtml(vehicleLabel(vehicle)) + '</span></div></div>' +
      '<span class="badge ' + (trip.status === 'Em rota' ? 'badge-green' : trip.status === 'Concluída' ? 'badge-blue' : 'badge-amber') + '">' + escapeHtml(trip.status) + '</span>' +
      '</div>' +
      '<div class="driver-trip-stats">' +
      '<div class="bus-metric"><span class="bus-metric-label">Paradas</span><span class="bus-metric-value">' + stops.length + '</span></div>' +
      '<div class="bus-metric"><span class="bus-metric-label">Alunos na linha</span><span class="bus-metric-value">' + students.length + '</span></div>' +
      '<div class="bus-metric"><span class="bus-metric-label">Embarques</span><span class="bus-metric-value">' + trip.boarded.length + '/' + students.length + '</span></div>' +
      '<div class="bus-metric"><span class="bus-metric-label">Próxima parada</span><span class="bus-metric-value" style="font-size: 0.78rem">' + escapeHtml(stops[current].name) + '</span></div>' +
      '</div>' +
      '<div class="bus-progress">' +
      '<div class="bus-progress-labels"><span>Progresso da viagem</span><span>' + progress + '%</span></div>' +
      '<div class="bus-progress-track" role="progressbar" aria-label="Progresso da viagem" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '">' +
      '<div class="bus-progress-fill" style="width:' + progress + '%"></div></div>' +
      '</div>' +
      '<div class="driver-actions">' +
      (trip.status === 'Em rota'
        ? '<button type="button" class="btn btn-secondary" data-action="trip-pause">Pausar viagem</button>'
        : '<button type="button" class="btn btn-primary" data-action="trip-start">' + (trip.status === 'Pausada' ? 'Retomar viagem' : 'Iniciar viagem') + '</button>') +
      '<button type="button" class="btn btn-secondary" data-action="trip-advance"' + (trip.status !== 'Em rota' ? ' disabled' : '') + '>Registrar próxima parada</button>' +
      '<button type="button" class="btn btn-ghost" data-action="trip-finish">Concluir viagem</button>' +
      '</div>' +
      '<div class="stops-draft-list" style="margin-top: 6px">' +
      stops
        .map(
          (stop, index) =>
            '<div class="driver-stop-row' + (index === current ? ' is-next' : '') + (index < current ? ' is-done' : '') + '">' +
            '<div class="driver-stop-info"><span class="stop-order-num">' + (index + 1) + '</span>' +
            '<div><span class="cell-title">' + escapeHtml(stop.name) + '</span><span class="cell-sub">' + escapeHtml(stop.bairro) + '</span></div></div>' +
            '<div class="driver-actions">' +
            (index < current
              ? '<span class="status-label status-success">Concluída</span>'
              : index === current
              ? '<span class="badge badge-blue">Parada atual</span>'
              : '<span class="cell-sub">Aguarda</span>') +
            '</div></div>'
        )
        .join('') +
      '</div>' +
      '</div>' +

      '<div class="student-side">' +
      '<div class="panel">' +
      '<div class="panel-header"><h2 class="panel-title">Embarques da linha</h2><span class="panel-meta">' + escapeHtml(route.code) + '</span></div>' +
      (students.length
        ? '<div class="stops-draft-list">' +
          students
            .map((student) => {
              const boarded = trip.boarded.includes(student.id);
              return (
                '<div class="driver-stop-row"><div class="driver-stop-info"><span class="cell-avatar is-amber">' + escapeHtml(initials(student.name)) + '</span>' +
                '<div><span class="cell-title">' + escapeHtml(student.name) + '</span><span class="cell-sub">' + escapeHtml(student.boardingStop) + ' · ' + escapeHtml(student.bairro) + '</span></div></div>' +
                '<button type="button" class="btn btn-sm ' + (boarded ? 'btn-secondary' : 'btn-primary') + '" data-action="trip-toggle-board" data-id="' + student.id + '">' +
                (boarded ? 'Desembarcar' : 'Embarcou') + '</button></div>'
              );
            })
            .join('') +
          '</div>'
        : '<p class="panel-meta">Nenhum aluno vinculado a esta rota.</p>') +
      '</div>' +
      '<div class="panel">' +
      '<div class="panel-header"><h2 class="panel-title">GPS simulado</h2><span class="panel-meta">Atualização contínua</span></div>' +
      '<div class="storage-stats-grid" style="margin: 0">' +
      '<div class="storage-stat"><span>Latitude</span><strong>' + position.lat.toFixed(5) + '</strong></div>' +
      '<div class="storage-stat"><span>Longitude</span><strong>' + position.lng.toFixed(5) + '</strong></div>' +
      '<div class="storage-stat"><span>Veículo</span><strong>' + escapeHtml(vehicle ? vehicle.code : '—') + '</strong></div>' +
      '<div class="storage-stat"><span>Telemetria</span><strong>Simulada</strong></div>' +
      '</div>' +
      '<p class="panel-meta" style="margin-top: 10px">As coordenadas são calculadas localmente, sem integração com rastreadores reais.</p>' +
      '</div>' +
      '</div>';
  }

  function updateTripStatus(status) {
    const driver = getDriver(state.settings.selectedDriverId) || state.drivers[0];
    if (!driver) return;
    const trip = getTrip(driver.id);
    trip.status = status;
    if (status === 'Aguardando início') trip.currentStopIndex = 0;
    Storage.save(state);
    logActivity('Viagem de ' + driver.name + ' alterada para "' + status + '".');
    renderDriverArea();
    showToast('Situação da viagem: ' + status + '.');
  }

  // ==================== 16. RELATÓRIOS ====================
  function barList(items, color) {
    if (!items.length) return '<p class="panel-meta">Sem dados para exibir.</p>';
    const max = Math.max.apply(null, items.map((item) => item.value).concat([1]));
    return items
      .map(
        (item) =>
          '<div class="report-bar-row"><span title="' + escapeHtml(item.label) + '">' + escapeHtml(item.label) + '</span>' +
          '<div class="report-bar-track"><div class="report-bar-fill" style="width:' + Math.round((item.value / max) * 100) + '%' + (color ? '; background:' + color : '') + '"></div></div>' +
          '<span class="report-bar-value">' + item.value + '</span></div>'
      )
      .join('');
  }

  function renderReports() {
    const bySchool = state.schools
      .map((school) => ({ label: school.name.replace(/\s*—.*/, ''), value: state.students.filter((s) => s.schoolId === school.id).length }))
      .sort((a, b) => b.value - a.value);
    const byRoute = state.routes.map((route) => ({ label: route.code, value: routeStudents(route.id).length }));
    const bairroCount = {};
    state.students.forEach((student) => {
      bairroCount[student.bairro] = (bairroCount[student.bairro] || 0) + 1;
    });
    const byBairro = Object.keys(bairroCount)
      .map((bairro) => ({ label: bairro, value: bairroCount[bairro] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);

    $('#print-timestamp').textContent =
      'Emitido em ' + new Date().toLocaleString('pt-BR') + ' · dados demonstrativos salvos neste navegador';

    const requests = state.boardingRequests.slice(0, 6);

    $('#reports-container').innerHTML =
      '<div class="panel panel-full">' +
      '<div class="panel-header"><h2 class="panel-title">Visão geral</h2><span class="panel-meta">Consolidado geral</span></div>' +
      '<div class="report-kpi-row" style="grid-template-columns: repeat(4, minmax(0, 1fr))">' +
      '<div class="report-kpi"><span>Alunos</span><strong>' + state.students.length + '</strong></div>' +
      '<div class="report-kpi"><span>Rotas</span><strong>' + state.routes.length + '</strong></div>' +
      '<div class="report-kpi"><span>Veículos</span><strong>' + state.vehicles.length + '</strong></div>' +
      '<div class="report-kpi"><span>Escolas</span><strong>' + state.schools.length + '</strong></div>' +
      '</div>' +
      '<p class="panel-meta">Relatório gerado automaticamente a partir dos cadastros locais. Nenhum dado real de estudante é utilizado nesta demonstração.</p>' +
      '</div>' +

      '<div class="panel"><div class="panel-header"><h2 class="panel-title">Alunos por escola</h2><span class="panel-meta">' + state.students.length + ' alunos</span></div>' + barList(bySchool) + '</div>' +
      '<div class="panel"><div class="panel-header"><h2 class="panel-title">Alunos por rota</h2><span class="panel-meta">' + state.routes.length + ' rotas</span></div>' + barList(byRoute) + '</div>' +
      '<div class="panel"><div class="panel-header"><h2 class="panel-title">Alunos por bairro</h2><span class="panel-meta">Origem dos embarques</span></div>' + barList(byBairro) + '</div>' +
      '<div class="panel"><div class="panel-header"><h2 class="panel-title">Frota e condutores</h2><span class="panel-meta">Situação operacional</span></div>' +
      '<div class="report-kpi-row">' +
      '<div class="report-kpi"><span>Em operação</span><strong>' + state.vehicles.filter((v) => v.status === 'Em operação').length + '</strong></div>' +
      '<div class="report-kpi"><span>Disponíveis</span><strong>' + state.vehicles.filter((v) => v.status === 'Disponível').length + '</strong></div>' +
      '<div class="report-kpi"><span>Manutenção</span><strong>' + state.vehicles.filter((v) => v.status === 'Em manutenção').length + '</strong></div>' +
      '<div class="report-kpi"><span>CNH vencida</span><strong>' + state.drivers.filter((d) => isExpired(d.cnhValidity)).length + '</strong></div>' +
      '</div>' +
      '<p class="panel-meta">Vistorias vencidas: ' + state.vehicles.filter((v) => isExpired(v.inspection)).length + ' veículo(s).</p></div>' +

      '<div class="panel panel-full"><div class="panel-header"><h2 class="panel-title">Solicitações de embarque alternativo</h2><span class="panel-meta">' + state.boardingRequests.length + ' registros</span></div>' +
      (requests.length
        ? '<table class="data-table"><thead><tr><th>Aluno</th><th>Rota</th><th>Ponto</th><th>Registrado em</th></tr></thead><tbody>' +
          requests
            .map(
              (request) =>
                '<tr><td>' + escapeHtml(request.studentName) + '</td><td><span class="badge badge-blue">' + escapeHtml(request.routeCode) + '</span></td><td>' +
                escapeHtml(request.stop) + '</td><td class="font-mono" style="font-size: 0.78rem">' + new Date(request.createdAt).toLocaleString('pt-BR') + '</td></tr>'
            )
            .join('') +
          '</tbody></table>'
        : '<p class="panel-meta">Nenhuma solicitação registrada. Use o botão "Tenho outra opção de embarque" na área do aluno.</p>') +
      '</div>';
  }

  // ==================== 17. CONFIGURAÇÕES ====================
  function renderSettings() {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const sizeKb = (new Blob([raw]).size / 1024).toFixed(1);
    $('#storage-stats').innerHTML =
      '<div class="storage-stat"><span>Espaço utilizado</span><strong>' + sizeKb + ' KB</strong></div>' +
      '<div class="storage-stat"><span>Alunos</span><strong>' + state.students.length + '</strong></div>' +
      '<div class="storage-stat"><span>Rotas</span><strong>' + state.routes.length + '</strong></div>' +
      '<div class="storage-stat"><span>Veículos</span><strong>' + state.vehicles.length + '</strong></div>' +
      '<div class="storage-stat"><span>Motoristas</span><strong>' + state.drivers.length + '</strong></div>' +
      '<div class="storage-stat"><span>Escolas</span><strong>' + state.schools.length + '</strong></div>';
    $('#cfg-sim-speed').value = String(simSpeed);
    $('#cfg-map-provider').value = usingGoogle ? 'google' : 'leaflet';
  }

  function exportJson() {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'onibusrota-escolar-dados.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast('Backup JSON gerado.');
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = Storage.normalize(parsed);
        Storage.save(state);
        renderCurrentView();
        showToast('Dados importados com sucesso.');
      } catch (error) {
        showToast('Arquivo inválido: não foi possível importar.', 'error');
      }
    };
    reader.readAsText(file);
  }

  // ==================== 18. FICHAS E DETALHES ====================
  function detailGrid(items) {
    return '<div class="detail-grid">' + items.map((item) => '<div class="detail-item"><span class="detail-label">' + escapeHtml(item.label) + '</span><p class="detail-value">' + (item.html || escapeHtml(item.value)) + '</p></div>').join('') + '</div>';
  }

  function openStudentDetail(id) {
    const student = getStudent(id);
    if (!student) return;
    const school = getSchool(student.schoolId);
    const route = getRoute(student.routeId);
    openModal({
      title: 'Ficha do aluno',
      bodyHtml:
        detailGrid([
          { label: 'Nome (fictício)', value: student.name },
          { label: 'Matrícula', value: student.registration },
          { label: 'Escola', value: school ? school.name : '—' },
          { label: 'Série / turma', value: student.grade },
          { label: 'Endereço', value: student.address },
          { label: 'Bairro', value: student.bairro },
          { label: 'Responsável', value: student.guardian },
          { label: 'Telefone', value: student.guardianPhone },
          { label: 'Rota', value: route ? route.code + ' — ' + route.name : 'Sem rota' },
          { label: 'Ponto de embarque', value: student.boardingStop },
        ]) +
        '<p class="panel-meta" style="margin-top: 16px">Registro demonstrativo. Não utilize dados reais de crianças e adolescentes nesta versão.</p>',
      actions: [{ label: 'Editar cadastro', variant: 'btn-primary', onClick: function () { closeModal(); editStudent(id); } }, { label: 'Fechar', variant: 'btn-secondary', onClick: closeModal }],
    });
  }

  function openDriverDetail(id) {
    const driver = getDriver(id);
    if (!driver) return;
    const vehicle = getVehicle(driver.vehicleId);
    const route = getRoute(driver.routeId);
    openModal({
      title: 'Ficha do motorista',
      bodyHtml: detailGrid([
        { label: 'Nome', value: driver.name },
        { label: 'CPF', value: driver.cpf },
        { label: 'Telefone', value: driver.phone },
        { label: 'CNH', value: driver.cnh + ' · categoria ' + driver.cnhCategory },
        { label: 'Validade da CNH', value: formatDate(driver.cnhValidity), html: isExpired(driver.cnhValidity) ? '<span class="status-danger">' + formatDate(driver.cnhValidity) + ' (vencida)</span>' : formatDate(driver.cnhValidity) },
        { label: 'Situação', value: driver.status },
        { label: 'Veículo', value: vehicle ? vehicleLabel(vehicle) : 'Sem veículo' },
        { label: 'Rota', value: route ? route.code + ' — ' + route.name : 'Sem rota' },
      ]),
      actions: [{ label: 'Editar cadastro', variant: 'btn-primary', onClick: function () { closeModal(); editDriver(id); } }, { label: 'Fechar', variant: 'btn-secondary', onClick: closeModal }],
    });
  }

  function openVehicleDetail(id) {
    const vehicle = getVehicle(id);
    if (!vehicle) return;
    const driver = getDriver(vehicle.driverId);
    const route = state.routes.find((r) => r.vehicleId === vehicle.id);
    const occupancy = route ? routeOccupancy(route) : { total: 0, capacity: vehicle.capacity };
    openModal({
      title: 'Ficha do veículo',
      bodyHtml: detailGrid([
        { label: 'Código', value: vehicle.code },
        { label: 'Placa', value: vehicle.plate },
        { label: 'Modelo', value: vehicle.model },
        { label: 'Ano', value: String(vehicle.year) },
        { label: 'Capacidade', value: vehicle.capacity + ' lugares' },
        { label: 'Vistoria', value: formatDate(vehicle.inspection), html: isExpired(vehicle.inspection) ? '<span class="status-danger">' + formatDate(vehicle.inspection) + ' (vencida)</span>' : formatDate(vehicle.inspection) },
        { label: 'Situação', value: vehicle.status },
        { label: 'Motorista', value: driver ? driver.name : 'Sem motorista' },
        { label: 'Rota', value: route ? route.code + ' — ' + route.name : 'Sem rota' },
        { label: 'Ocupação', value: occupancy.total + ' de ' + occupancy.capacity + ' lugares' },
      ]),
      actions: [{ label: 'Editar cadastro', variant: 'btn-primary', onClick: function () { closeModal(); editVehicle(id); } }, { label: 'Fechar', variant: 'btn-secondary', onClick: closeModal }],
    });
  }

  function openRouteStudents(id) {
    const route = getRoute(id);
    if (!route) return;
    const students = routeStudents(id);
    openModal({
      title: 'Alunos da rota ' + route.code,
      wide: true,
      bodyHtml: students.length
        ? '<table class="data-table"><thead><tr><th>Aluno</th><th>Escola</th><th>Bairro</th><th>Ponto</th></tr></thead><tbody>' +
          students
            .map((student) => {
              const school = getSchool(student.schoolId);
              return '<tr><td>' + escapeHtml(student.name) + '</td><td>' + escapeHtml(school ? school.name : '—') + '</td><td>' + escapeHtml(student.bairro) + '</td><td>' + escapeHtml(student.boardingStop) + '</td></tr>';
            })
            .join('') +
          '</tbody></table>'
        : '<p>Nenhum aluno vinculado a esta rota.</p>',
    });
  }

  // ==================== 19. BUSCA GLOBAL ====================
  let searchResults = [];
  let searchIndex = -1;

  function buildSearchIndex(term) {
    const query = term.trim().toLowerCase();
    if (!query) return [];
    const results = [];
    state.students.forEach((student) => {
      if ((student.name + ' ' + student.registration + ' ' + student.bairro).toLowerCase().includes(query)) {
        results.push({ type: 'Aluno', view: 'alunos', id: student.id, title: student.name, subtitle: student.registration + ' · ' + student.bairro, action: openStudentDetail });
      }
    });
    state.routes.forEach((route) => {
      if ((route.code + ' ' + route.name + ' ' + route.origin + ' ' + route.destination).toLowerCase().includes(query)) {
        results.push({ type: 'Rota', view: 'rotas', id: route.id, title: route.code + ' — ' + route.name, subtitle: route.shift + ' · ' + route.status, action: editRoute });
      }
    });
    state.vehicles.forEach((vehicle) => {
      if ((vehicle.code + ' ' + vehicle.plate + ' ' + vehicle.model).toLowerCase().includes(query)) {
        results.push({ type: 'Veículo', view: 'veiculos', id: vehicle.id, title: vehicle.code + ' · ' + vehicle.plate, subtitle: vehicle.model, action: openVehicleDetail });
      }
    });
    state.drivers.forEach((driver) => {
      if ((driver.name + ' ' + driver.cpf).toLowerCase().includes(query)) {
        results.push({ type: 'Motorista', view: 'motoristas', id: driver.id, title: driver.name, subtitle: 'CNH ' + driver.cnh, action: openDriverDetail });
      }
    });
    state.schools.forEach((school) => {
      if ((school.name + ' ' + school.bairro + ' ' + school.address).toLowerCase().includes(query)) {
        results.push({ type: 'Escola', view: 'escolas', id: school.id, title: school.name, subtitle: school.bairro, action: editSchool });
      }
    });
    return results.slice(0, 12);
  }

  function renderSearchResults(term) {
    searchResults = buildSearchIndex(term);
    searchIndex = searchResults.length ? 0 : -1;
    const container = $('#search-results');
    if (!term.trim()) {
      container.innerHTML = '<p class="search-empty">Digite para buscar alunos, rotas, veículos, motoristas e escolas.</p>';
      return;
    }
    if (!searchResults.length) {
      container.innerHTML = '<p class="search-empty">Nenhum resultado para "' + escapeHtml(term) + '".</p>';
      return;
    }
    let lastType = '';
    container.innerHTML = searchResults
      .map((result, index) => {
        let html = '';
        if (result.type !== lastType) {
          html += '<div class="search-group-label">' + escapeHtml(result.type) + '</div>';
          lastType = result.type;
        }
        html +=
          '<button type="button" class="search-result' + (index === searchIndex ? ' is-selected' : '') + '" data-action="search-select" data-index="' + index + '">' +
          '<span class="search-result-icon"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg></span>' +
          '<span><strong>' + escapeHtml(result.title) + '</strong><span>' + escapeHtml(result.subtitle) + '</span></span></button>';
        return html;
      })
      .join('');
  }

  function openSearch() {
    $('#search-overlay').hidden = false;
    const input = $('#search-input');
    input.value = '';
    renderSearchResults('');
    input.focus();
  }

  function closeSearch() {
    $('#search-overlay').hidden = true;
  }

  function selectSearchResult(index) {
    const result = searchResults[index];
    if (!result) return;
    closeSearch();
    navigateTo(result.view);
    window.setTimeout(function () {
      result.action(result.id);
    }, 60);
  }

  // ==================== 20. FORMULÁRIOS ====================
  function submitRoute(event) {
    event.preventDefault();
    clearFieldErrors($('#route-form'));
    const id = $('#route-id').value;
    const data = {
      code: $('#route-code').value.trim().toUpperCase(),
      name: $('#route-name').value.trim(),
      shift: $('#route-shift').value,
      origin: $('#route-origin').value.trim(),
      destination: $('#route-destination').value.trim(),
      driverId: $('#route-driver-id').value,
      vehicleId: $('#route-vehicle-id').value,
      status: $('#route-status').value,
      color: $('#route-color').value,
      stops: draftStops,
    };
    let valid = true;
    if (!data.code) { setFieldError('err-route-code', 'Informe o código da rota.'); markInvalid('route-code'); valid = false; }
    else if (state.routes.some((route) => route.code === data.code && route.id !== id)) { setFieldError('err-route-code', 'Já existe uma rota com este código.'); markInvalid('route-code'); valid = false; }
    if (!data.name) { setFieldError('err-route-name', 'Informe o nome da rota.'); markInvalid('route-name'); valid = false; }
    if (!data.origin) { setFieldError('err-route-origin', 'Informe o ponto inicial.'); markInvalid('route-origin'); valid = false; }
    if (!data.destination) { setFieldError('err-route-destination', 'Informe o ponto final.'); markInvalid('route-destination'); valid = false; }
    if (!data.vehicleId) { setFieldError('err-route-vehicle', 'Selecione o veículo da rota.'); markInvalid('route-vehicle-id'); valid = false; }
    if (draftStops.length < 2) { setFieldError('err-route-stops', 'Adicione pelo menos duas paradas.'); valid = false; }
    if (!valid) return;

    if (id) {
      const route = getRoute(id);
      Object.assign(route, data);
      logActivity('Rota ' + data.code + ' atualizada.');
      showToast('Rota ' + data.code + ' atualizada.');
    } else {
      state.routes.push(Object.assign({ id: uid('rot') }, data));
      logActivity('Nova rota ' + data.code + ' cadastrada.');
      showToast('Rota ' + data.code + ' cadastrada.');
    }
    Storage.save(state);
    resetRouteForm();
    renderRoutesView();
  }

  function submitVehicle(event) {
    event.preventDefault();
    clearFieldErrors($('#vehicle-form'));
    const id = $('#vehicle-id').value;
    const data = {
      code: $('#vehicle-code').value.trim().toUpperCase(),
      plate: maskPlate($('#vehicle-plate').value),
      model: $('#vehicle-model').value.trim(),
      year: Number($('#vehicle-year').value),
      capacity: Number($('#vehicle-capacity').value),
      inspection: $('#vehicle-inspection').value,
      status: $('#vehicle-status').value,
      driverId: $('#vehicle-driver-id').value,
    };
    let valid = true;
    if (!data.code) { setFieldError('err-vehicle-code', 'Informe o código do veículo.'); markInvalid('vehicle-code'); valid = false; }
    else if (state.vehicles.some((v) => v.code === data.code && v.id !== id)) { setFieldError('err-vehicle-code', 'Já existe um veículo com este código.'); markInvalid('vehicle-code'); valid = false; }
    if (!data.plate || data.plate.length < 7) { setFieldError('err-vehicle-plate', 'Informe uma placa válida.'); markInvalid('vehicle-plate'); valid = false; }
    else if (state.vehicles.some((v) => v.plate === data.plate && v.id !== id)) { setFieldError('err-vehicle-plate', 'Já existe um veículo com esta placa.'); markInvalid('vehicle-plate'); valid = false; }
    if (!data.model) { setFieldError('err-vehicle-model', 'Informe o modelo do veículo.'); markInvalid('vehicle-model'); valid = false; }
    if (!data.year || data.year < 1990 || data.year > 2030) { setFieldError('err-vehicle-year', 'Informe um ano entre 1990 e 2030.'); markInvalid('vehicle-year'); valid = false; }
    if (!data.capacity || data.capacity < 1) { setFieldError('err-vehicle-capacity', 'Informe a capacidade.'); markInvalid('vehicle-capacity'); valid = false; }
    if (!data.inspection) { setFieldError('err-vehicle-inspection', 'Informe a validade da vistoria.'); markInvalid('vehicle-inspection'); valid = false; }
    if (!valid) return;

    let vehicleId = id;
    if (id) {
      Object.assign(getVehicle(id), data);
      logActivity('Veículo ' + data.code + ' atualizado.');
      showToast('Veículo ' + data.code + ' atualizado.');
    } else {
      vehicleId = uid('veh');
      state.vehicles.push(Object.assign({ id: vehicleId }, data));
      logActivity('Veículo ' + data.code + ' adicionado à frota.');
      showToast('Veículo ' + data.code + ' cadastrado.');
    }

    // Sincroniza o vínculo motorista ↔ veículo
    state.drivers.forEach((driver) => {
      if (driver.vehicleId === vehicleId && driver.id !== data.driverId) driver.vehicleId = '';
    });
    if (data.driverId) {
      const driver = getDriver(data.driverId);
      if (driver) driver.vehicleId = vehicleId;
    }

    Storage.save(state);
    resetVehicleForm();
    renderVehiclesView();
  }

  function submitDriver(event) {
    event.preventDefault();
    clearFieldErrors($('#driver-form'));
    const id = $('#driver-id').value;
    const data = {
      name: $('#driver-name').value.trim(),
      cpf: maskCpf($('#driver-cpf').value),
      phone: maskPhone($('#driver-phone').value),
      cnh: $('#driver-cnh').value.replace(/\D/g, ''),
      cnhCategory: $('#driver-cnh-cat').value,
      cnhValidity: $('#driver-cnh-valid').value,
      vehicleId: $('#driver-vehicle-id').value,
      routeId: $('#driver-route-id').value,
      status: $('#driver-status').value,
    };
    let valid = true;
    if (!data.name) { setFieldError('err-driver-name', 'Informe o nome do motorista.'); markInvalid('driver-name'); valid = false; }
    if (!isValidCpf(data.cpf)) { setFieldError('err-driver-cpf', 'Informe um CPF válido.'); markInvalid('driver-cpf'); valid = false; }
    else if (state.drivers.some((d) => d.cpf === data.cpf && d.id !== id)) { setFieldError('err-driver-cpf', 'Já existe um motorista com este CPF.'); markInvalid('driver-cpf'); valid = false; }
    if (data.phone.replace(/\D/g, '').length < 10) { setFieldError('err-driver-phone', 'Informe um telefone com DDD.'); markInvalid('driver-phone'); valid = false; }
    if (data.cnh.length !== 11) { setFieldError('err-driver-cnh', 'A CNH deve ter 11 dígitos.'); markInvalid('driver-cnh'); valid = false; }
    if (!data.cnhValidity) { setFieldError('err-driver-cnh-valid', 'Informe a validade da CNH.'); markInvalid('driver-cnh-valid'); valid = false; }
    if (!valid) return;

    let driverId = id;
    if (id) {
      Object.assign(getDriver(id), data);
      logActivity('Cadastro do motorista ' + data.name + ' atualizado.');
      showToast('Motorista atualizado.');
    } else {
      driverId = uid('drv');
      state.drivers.push(Object.assign({ id: driverId }, data));
      logActivity('Motorista ' + data.name + ' cadastrado.');
      showToast('Motorista cadastrado.');
    }

    state.vehicles.forEach((vehicle) => {
      if (vehicle.driverId === driverId && vehicle.id !== data.vehicleId) vehicle.driverId = '';
    });
    if (data.vehicleId) {
      const vehicle = getVehicle(data.vehicleId);
      if (vehicle) vehicle.driverId = driverId;
    }

    Storage.save(state);
    resetDriverForm();
    renderDriversView();
  }

  function submitStudent(event) {
    event.preventDefault();
    clearFieldErrors($('#student-form'));
    const id = $('#student-id').value;
    const data = {
      name: $('#student-name').value.trim(),
      registration: $('#student-registration').value.trim().toUpperCase(),
      schoolId: $('#student-school-id').value,
      grade: $('#student-grade').value.trim(),
      address: $('#student-address').value.trim(),
      bairro: $('#student-bairro').value.trim(),
      guardian: $('#student-guardian').value.trim(),
      guardianPhone: maskPhone($('#student-guardian-phone').value),
      routeId: $('#student-route-id').value,
      boardingStop: $('#student-stop').value.trim(),
    };
    let valid = true;
    if (!data.name) { setFieldError('err-student-name', 'Informe o nome do aluno.'); markInvalid('student-name'); valid = false; }
    if (!data.registration) { setFieldError('err-student-registration', 'Informe a matrícula.'); markInvalid('student-registration'); valid = false; }
    else if (state.students.some((s) => s.registration === data.registration && s.id !== id)) { setFieldError('err-student-registration', 'Já existe um aluno com esta matrícula.'); markInvalid('student-registration'); valid = false; }
    if (!data.schoolId) { setFieldError('err-student-school', 'Selecione a escola.'); markInvalid('student-school-id'); valid = false; }
    if (!data.grade) { setFieldError('err-student-grade', 'Informe a série ou turma.'); markInvalid('student-grade'); valid = false; }
    if (!data.address) { setFieldError('err-student-address', 'Informe o endereço.'); markInvalid('student-address'); valid = false; }
    if (!data.bairro) { setFieldError('err-student-bairro', 'Informe o bairro.'); markInvalid('student-bairro'); valid = false; }
    if (!data.guardian) { setFieldError('err-student-guardian', 'Informe o responsável.'); markInvalid('student-guardian'); valid = false; }
    if (data.guardianPhone.replace(/\D/g, '').length < 10) { setFieldError('err-student-guardian-phone', 'Informe um telefone válido.'); markInvalid('student-guardian-phone'); valid = false; }
    if (!data.boardingStop) { setFieldError('err-student-stop', 'Informe o ponto de embarque.'); markInvalid('student-stop'); valid = false; }
    if (!valid) return;

    if (id) {
      Object.assign(getStudent(id), data);
      logActivity('Cadastro do aluno ' + data.name + ' atualizado.');
      showToast('Aluno atualizado.');
    } else {
      state.students.push(Object.assign({ id: uid('stu') }, data));
      logActivity('Aluno fictício ' + data.name + ' cadastrado.');
      showToast('Aluno cadastrado.');
    }
    Storage.save(state);
    resetStudentForm();
    renderStudentsView();
  }

  function submitSchool(event) {
    event.preventDefault();
    clearFieldErrors($('#school-form'));
    const id = $('#school-id').value;
    const data = {
      name: $('#school-name').value.trim(),
      address: $('#school-address').value.trim(),
      bairro: $('#school-bairro').value.trim(),
      phone: maskPhone($('#school-phone').value),
      manager: $('#school-manager').value.trim(),
      status: $('#school-status').value,
      lat: Number($('#school-lat').value),
      lng: Number($('#school-lng').value),
    };
    let valid = true;
    if (!data.name) { setFieldError('err-school-name', 'Informe o nome da escola.'); markInvalid('school-name'); valid = false; }
    if (!data.address) { setFieldError('err-school-address', 'Informe o endereço.'); markInvalid('school-address'); valid = false; }
    if (!data.bairro) { setFieldError('err-school-bairro', 'Informe o bairro.'); markInvalid('school-bairro'); valid = false; }
    if (data.phone.replace(/\D/g, '').length < 10) { setFieldError('err-school-phone', 'Informe um telefone válido.'); markInvalid('school-phone'); valid = false; }
    if (!data.manager) { setFieldError('err-school-manager', 'Informe o responsável.'); markInvalid('school-manager'); valid = false; }
    if (!data.lat || data.lat < -90 || data.lat > 90) { setFieldError('err-school-lat', 'Latitude inválida (use -8,4...).'); markInvalid('school-lat'); valid = false; }
    if (!data.lng || data.lng < -180 || data.lng > 180) { setFieldError('err-school-lng', 'Longitude inválida (use -37,...).'); markInvalid('school-lng'); valid = false; }
    if (!valid) return;

    if (id) {
      Object.assign(getSchool(id), data);
      logActivity('Escola ' + data.name + ' atualizada.');
      showToast('Escola atualizada.');
    } else {
      state.schools.push(Object.assign({ id: uid('sch') }, data));
      logActivity('Escola ' + data.name + ' cadastrada.');
      showToast('Escola cadastrada.');
    }
    Storage.save(state);
    resetSchoolForm();
    renderSchoolsView();
  }

  // ==================== 21. AÇÕES ====================
  function focusRouteOnMap(routeId) {
    const route = getRoute(routeId);
    if (!route) return;
    navigateTo('mapa');
    $('#map-route-filter').value = route.id;
    drawMapEntities();
    if (map && route.stops.length) {
      const bounds = window.L.latLngBounds(route.stops.map((stop) => [stop.lat, stop.lng]));
      map.fitBounds(bounds.pad(0.2));
    }
  }

  function handleAction(action, dataset, element) {
    switch (action) {
      case 'stop-up':
      case 'stop-down': {
        const index = Number(dataset.index);
        const target = action === 'stop-up' ? index - 1 : index + 1;
        if (target < 0 || target >= draftStops.length) return;
        const temp = draftStops[index];
        draftStops[index] = draftStops[target];
        draftStops[target] = temp;
        renderDraftStops();
        break;
      }
      case 'stop-remove':
        draftStops.splice(Number(dataset.index), 1);
        renderDraftStops();
        break;
      case 'route-edit':
        editRoute(dataset.id);
        break;
      case 'route-map':
        focusRouteOnMap(dataset.id);
        break;
      case 'route-students':
        openRouteStudents(dataset.id);
        break;
      case 'route-delete': {
        const route = getRoute(dataset.id);
        if (!route) return;
        confirmAction({
          title: 'Excluir rota',
          message: 'Deseja excluir a rota ' + route.code + '? Os alunos vinculados ficarão sem rota até serem reatribuídos.',
          confirmLabel: 'Excluir rota',
          onConfirm: function () {
            state.routes = state.routes.filter((r) => r.id !== route.id);
            state.students.forEach((student) => {
              if (student.routeId === route.id) student.routeId = '';
            });
            state.drivers.forEach((driver) => {
              if (driver.routeId === route.id) driver.routeId = '';
            });
            delete sim[route.id];
            logActivity('Rota ' + route.code + ' excluída.');
            Storage.save(state);
            renderRoutesView();
            renderFleetPanel();
            showToast('Rota excluída.');
          },
        });
        break;
      }
      case 'vehicle-edit':
        editVehicle(dataset.id);
        break;
      case 'vehicle-detail':
        openVehicleDetail(dataset.id);
        break;
      case 'vehicle-delete': {
        const vehicle = getVehicle(dataset.id);
        if (!vehicle) return;
        confirmAction({
          title: 'Excluir veículo',
          message: 'Deseja remover o veículo ' + vehicle.code + ' da frota?',
          confirmLabel: 'Excluir veículo',
          onConfirm: function () {
            state.vehicles = state.vehicles.filter((v) => v.id !== vehicle.id);
            state.drivers.forEach((driver) => {
              if (driver.vehicleId === vehicle.id) driver.vehicleId = '';
            });
            state.routes.forEach((route) => {
              if (route.vehicleId === vehicle.id) route.vehicleId = '';
            });
            logActivity('Veículo ' + vehicle.code + ' removido da frota.');
            Storage.save(state);
            renderVehiclesView();
            showToast('Veículo excluído.');
          },
        });
        break;
      }
      case 'driver-edit':
        editDriver(dataset.id);
        break;
      case 'driver-detail':
        openDriverDetail(dataset.id);
        break;
      case 'driver-delete': {
        const driver = getDriver(dataset.id);
        if (!driver) return;
        confirmAction({
          title: 'Excluir motorista',
          message: 'Deseja excluir o cadastro de ' + driver.name + '?',
          confirmLabel: 'Excluir motorista',
          onConfirm: function () {
            state.drivers = state.drivers.filter((d) => d.id !== driver.id);
            state.vehicles.forEach((vehicle) => {
              if (vehicle.driverId === driver.id) vehicle.driverId = '';
            });
            state.routes.forEach((route) => {
              if (route.driverId === driver.id) route.driverId = '';
            });
            delete state.trips[driver.id];
            logActivity('Motorista ' + driver.name + ' excluído.');
            Storage.save(state);
            renderDriversView();
            showToast('Motorista excluído.');
          },
        });
        break;
      }
      case 'student-detail':
        openStudentDetail(dataset.id);
        break;
      case 'student-edit':
        editStudent(dataset.id);
        break;
      case 'student-delete': {
        const student = getStudent(dataset.id);
        if (!student) return;
        confirmAction({
          title: 'Excluir aluno',
          message: 'Deseja excluir o registro fictício de ' + student.name + '?',
          confirmLabel: 'Excluir aluno',
          onConfirm: function () {
            state.students = state.students.filter((s) => s.id !== student.id);
            if (state.settings.selectedStudentId === student.id) state.settings.selectedStudentId = state.students.length ? state.students[0].id : '';
            logActivity('Aluno fictício ' + student.name + ' excluído.');
            Storage.save(state);
            renderStudentsView();
            showToast('Aluno excluído.');
          },
        });
        break;
      }
      case 'school-map': {
        const school = getSchool(dataset.id);
        if (!school) return;
        navigateTo('mapa');
        initOrRefreshMap({ lat: school.lat, lng: school.lng, label: school.name });
        break;
      }
      case 'school-edit':
        editSchool(dataset.id);
        break;
      case 'school-delete': {
        const school = getSchool(dataset.id);
        if (!school) return;
        const linked = state.students.filter((s) => s.schoolId === school.id).length;
        confirmAction({
          title: 'Excluir escola',
          message: linked
            ? 'Esta escola possui ' + linked + ' aluno(s) vinculado(s). Ao excluir, os registros ficarão sem escola.'
            : 'Deseja excluir a escola ' + school.name + '?',
          confirmLabel: 'Excluir escola',
          onConfirm: function () {
            state.schools = state.schools.filter((s) => s.id !== school.id);
            state.students.forEach((student) => {
              if (student.schoolId === school.id) student.schoolId = '';
            });
            logActivity('Escola ' + school.name + ' excluída.');
            Storage.save(state);
            renderSchoolsView();
            showToast('Escola excluída.');
          },
        });
        break;
      }
      case 'fleet-focus': {
        const route = getRoute(dataset.id);
        followingRouteId = dataset.id;
        if (map && route && route.stops.length) {
          const position = getSimPosition(route);
          map.setView([position.lat, position.lng], 15, { animate: true });
        }
        renderFleetPanel();
        break;
      }
      case 'student-center-map': {
        const ctx = studentCtx;
        if (!ctx) return;
        navigateTo('mapa');
        $('#map-route-filter').value = ctx.route.id;
        drawMapEntities();
        if (map) map.setView([ctx.stop.lat, ctx.stop.lng], 15);
        break;
      }
      case 'student-request-alt':
        openAlternativeModal();
        break;
      case 'student-pick-alt':
        state.settings.studentRouteId = dataset.id;
        state.settings.studentStop = dataset.stop;
        state.settings.studentBairro = '';
        Storage.save(state);
        renderStudentArea();
        showToast('Ponto alternativo selecionado.');
        break;
      case 'trip-start':
        updateTripStatus('Em rota');
        break;
      case 'trip-pause':
        updateTripStatus('Pausada');
        break;
      case 'trip-finish':
        updateTripStatus('Concluída');
        break;
      case 'trip-advance': {
        const driver = getDriver(state.settings.selectedDriverId) || state.drivers[0];
        if (!driver) return;
        const trip = getTrip(driver.id);
        const route = getRoute(driver.routeId);
        if (!route) return;
        if (trip.status !== 'Em rota') {
          showToast('Inicie a viagem antes de registrar paradas.', 'warning');
          return;
        }
        if (trip.currentStopIndex < route.stops.length - 1) {
          trip.currentStopIndex += 1;
          logActivity('Parada "' + route.stops[trip.currentStopIndex].name + '" registrada na ' + route.code + '.');
          Storage.save(state);
          renderDriverArea();
        } else {
          updateTripStatus('Concluída');
        }
        break;
      }
      case 'trip-toggle-board': {
        const driver = getDriver(state.settings.selectedDriverId) || state.drivers[0];
        if (!driver) return;
        const trip = getTrip(driver.id);
        const student = getStudent(dataset.id);
        if (!student) return;
        const index = trip.boarded.indexOf(student.id);
        if (index >= 0) trip.boarded.splice(index, 1);
        else trip.boarded.push(student.id);
        Storage.save(state);
        renderDriverArea();
        showToast(index >= 0 ? 'Desembarque registrado.' : 'Embarque de ' + student.name + ' registrado.');
        break;
      }
      case 'search-select':
        selectSearchResult(Number(dataset.index));
        break;
      default:
        break;
    }
  }

  // ==================== 22. EVENTOS ====================
  function bindEvents() {
    document.addEventListener('click', function (event) {
      const nav = event.target.closest('[data-nav]');
      if (nav) {
        event.preventDefault();
        navigateTo(nav.dataset.nav);
        return;
      }
      const view = event.target.closest('[data-view]');
      if (view) {
        navigateTo(view.dataset.view);
        return;
      }
      const action = event.target.closest('[data-action]');
      if (action) {
        event.preventDefault();
        handleAction(action.dataset.action, action.dataset, action);
        return;
      }
      const speed = event.target.closest('[data-sim-speed]');
      if (speed) setSimSpeed(Number(speed.dataset.simSpeed), true);
    });

    $('#mobile-menu-btn').addEventListener('click', function () {
      if ($('#mobile-nav-drawer').hidden) openMobileMenu();
      else closeMobileMenu();
    });
    $('#sidebar-backdrop').addEventListener('click', closeMobileMenu);

    $('#admin-logout-btn').addEventListener('click', exitAdmin);
    $('#mobile-admin-logout-btn').addEventListener('click', exitAdmin);

    $('#admin-fill-example-btn').addEventListener('click', function () {
      $('#admin-login-user').value = ADMIN_USER;
      $('#admin-login-pass').value = ADMIN_PASS;
      $('#admin-login-pass').focus();
    });
    $('#admin-quick-enter-btn').addEventListener('click', function () {
      enterAdmin();
    });
    $('#admin-login-back-btn').addEventListener('click', function () {
      navigateTo('area-aluno');
    });
    $('#admin-login-form').addEventListener('submit', function (event) {
      event.preventDefault();
      const user = $('#admin-login-user').value.trim();
      const pass = $('#admin-login-pass').value;
      if ((user === ADMIN_USER || user.toLowerCase() === 'admin') && pass === ADMIN_PASS) {
        setFieldError('err-admin-login', '');
        enterAdmin();
      } else {
        setFieldError('err-admin-login', 'Usuário ou senha incorretos. Use o acesso de exemplo informado acima.');
        showToast('Credenciais inválidas.', 'error');
      }
    });

    $('#topbar-help-btn').addEventListener('click', openHelp);
    $('#footer-help-btn').addEventListener('click', openHelp);

    $('#hero-track-bus-btn').addEventListener('click', function () {
      $('#student-tracking-workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#hero-schedules-btn').addEventListener('click', function () {
      navigateTo('mapa');
    });

    $('#student-portal-select').addEventListener('change', function (event) {
      state.settings.selectedStudentId = event.target.value;
      state.settings.studentRouteId = '';
      state.settings.studentStop = '';
      state.settings.studentBairro = '';
      Storage.save(state);
      renderStudentArea();
    });
    $('#student-bairro-select').addEventListener('change', function (event) {
      state.settings.studentBairro = event.target.value;
      state.settings.studentRouteId = '';
      state.settings.studentStop = '';
      Storage.save(state);
      renderStudentArea();
    });
    $('#student-bus-select').addEventListener('change', function (event) {
      state.settings.studentRouteId = event.target.value;
      state.settings.studentStop = '';
      Storage.save(state);
      renderStudentArea();
    });
    $('#student-stop-select').addEventListener('change', function (event) {
      state.settings.studentStop = event.target.value;
      Storage.save(state);
      renderStudentArea();
    });
    $('#student-use-gps-btn').addEventListener('click', function () {
      if (!navigator.geolocation) {
        showToast('Seu navegador não oferece geolocalização.', 'warning');
        return;
      }
      showToast('Solicitando sua localização...');
      navigator.geolocation.getCurrentPosition(
        function (position) {
          studentUserLocation = { lat: position.coords.latitude, lng: position.coords.longitude, label: 'Sua localização' };
          if (map) {
            window.L.circleMarker([studentUserLocation.lat, studentUserLocation.lng], {
              radius: 8,
              color: '#16a34a',
              fillColor: '#22c55e',
              fillOpacity: 0.8,
              weight: 3,
            })
              .bindPopup('Sua localização')
              .addTo(map);
          }
          showToast('Localização capturada. Use o mapa para comparar com os pontos.');
        },
        function () {
          showToast('Não foi possível obter sua localização.', 'warning');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });

    // Mapa
    $('#map-route-filter').addEventListener('change', function () {
      drawMapEntities();
      renderFleetPanel();
    });
    ['layer-buses', 'layer-schools', 'layer-stops'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', drawMapEntities);
    });
    $('#map-toggle-sim-btn').addEventListener('click', function () {
      simRunning = !simRunning;
      this.textContent = simRunning ? 'Pausar simulação' : 'Retomar simulação';
      const indicator = $('#map-sim-status-text');
      indicator.textContent = simRunning ? 'Simulação em movimento' : 'Simulação pausada';
      indicator.classList.toggle('is-paused', !simRunning);
    });
    $('#map-reset-sim-btn').addEventListener('click', function () {
      Object.keys(sim).forEach((key) => delete sim[key]);
      state.routes.forEach((route) => ensureSim(route));
      drawMapEntities();
      renderFleetPanel();
      showToast('Trajetos reiniciados.');
    });
    $('#map-center-btn').addEventListener('click', function () {
      if (map) map.setView(ARCOVERDE_CENTER, 14);
    });
    $('#map-switch-provider-btn').addEventListener('click', function () {
      toggleGoogle(!usingGoogle);
    });
    $('#map-use-google-fallback-btn').addEventListener('click', function () {
      toggleGoogle(true);
    });
    $('#gmaps-back-leaflet-btn').addEventListener('click', function () {
      toggleGoogle(false);
    });

    // Formulários
    $('#route-form').addEventListener('submit', submitRoute);
    $('#vehicle-form').addEventListener('submit', submitVehicle);
    $('#driver-form').addEventListener('submit', submitDriver);
    $('#student-form').addEventListener('submit', submitStudent);
    $('#school-form').addEventListener('submit', submitSchool);

    $('#route-cancel-btn').addEventListener('click', resetRouteForm);
    $('#route-clear-btn').addEventListener('click', resetRouteForm);
    $('#vehicle-cancel-btn').addEventListener('click', resetVehicleForm);
    $('#vehicle-clear-btn').addEventListener('click', resetVehicleForm);
    $('#driver-cancel-btn').addEventListener('click', resetDriverForm);
    $('#driver-clear-btn').addEventListener('click', resetDriverForm);
    $('#student-cancel-btn').addEventListener('click', resetStudentForm);
    $('#student-clear-btn').addEventListener('click', resetStudentForm);
    $('#school-cancel-btn').addEventListener('click', resetSchoolForm);
    $('#school-clear-btn').addEventListener('click', resetSchoolForm);

    $('#add-stop-btn').addEventListener('click', function () {
      const name = $('#stop-name-input').value.trim();
      const bairro = $('#stop-bairro-input').value.trim();
      let lat = Number($('#stop-lat-input').value);
      let lng = Number($('#stop-lng-input').value);
      if (!name) {
        showToast('Informe o nome da parada.', 'warning');
        $('#stop-name-input').focus();
        return;
      }
      if (!lat || !lng) {
        const landmark = LANDMARKS[landmarkCursor % LANDMARKS.length];
        landmarkCursor += 1;
        lat = landmark.lat;
        lng = landmark.lng;
        if (!bairro) {
          $('#stop-bairro-input').value = landmark.bairro;
        }
      }
      if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        showToast('Coordenadas inválidas.', 'warning');
        return;
      }
      draftStops.push({ name: name, bairro: $('#stop-bairro-input').value.trim(), lat: lat, lng: lng });
      $('#stop-name-input').value = '';
      $('#stop-lat-input').value = '';
      $('#stop-lng-input').value = '';
      $('#stop-name-input').focus();
      renderDraftStops();
      showToast('Parada adicionada.');
    });

    $('#stop-suggest-coord-btn').addEventListener('click', function () {
      const landmark = LANDMARKS[landmarkCursor % LANDMARKS.length];
      landmarkCursor += 1;
      $('#stop-lat-input').value = landmark.lat;
      $('#stop-lng-input').value = landmark.lng;
      if (!$('#stop-bairro-input').value) $('#stop-bairro-input').value = landmark.bairro;
      if (!$('#stop-name-input').value) $('#stop-name-input').value = landmark.name;
      showToast('Coordenada sugerida: ' + landmark.name + '.');
    });

    $('#school-suggest-coord-btn').addEventListener('click', function () {
      const landmark = LANDMARKS[landmarkCursor % LANDMARKS.length];
      landmarkCursor += 1;
      $('#school-lat').value = landmark.lat;
      $('#school-lng').value = landmark.lng;
      if (!$('#school-bairro').value) $('#school-bairro').value = landmark.bairro;
      showToast('Coordenadas de ' + landmark.name + ' preenchidas.');
    });

    $('#route-autofill-btn').addEventListener('click', function () {
      const landmark = LANDMARKS[landmarkCursor % LANDMARKS.length];
      landmarkCursor += 1;
      $('#route-code').value = 'ARC-0' + (state.routes.length + 1);
      $('#route-name').value = landmark.bairro + ' → Centro';
      $('#route-origin').value = landmark.name;
      $('#route-destination').value = 'ETE Arcoverde';
      draftStops = [
        { name: landmark.name, bairro: landmark.bairro, lat: landmark.lat, lng: landmark.lng },
        { name: 'Praça da Bandeira (Centro)', bairro: 'Centro', lat: -8.4189, lng: -37.0537 },
        { name: 'ETE Arcoverde', bairro: 'São Cristóvão', lat: -8.4268, lng: -37.0432 },
      ];
      renderDraftStops();
      showToast('Exemplo de rota preenchido.');
    });

    $('#vehicle-autofill-btn').addEventListener('click', function () {
      $('#vehicle-code').value = 'BUS-0' + (state.vehicles.length + 1);
      $('#vehicle-plate').value = 'PEQ-' + Math.random().toString(36).slice(2, 6).toUpperCase().replace(/[^A-Z0-9]/g, '0').slice(0, 4);
      $('#vehicle-model').value = 'Marcopolo Volare W9';
      $('#vehicle-year').value = 2024;
      $('#vehicle-capacity').value = 28;
      $('#vehicle-inspection').value = '2027-12-15';
      $('#vehicle-status').value = 'Disponível';
      showToast('Exemplo de veículo preenchido.');
    });

    $('#driver-autofill-btn').addEventListener('click', function () {
      $('#driver-name').value = 'Maria das Graças Exemplo';
      $('#driver-cpf').value = '529.982.247-25';
      $('#driver-phone').value = '(87) 99888-7766';
      $('#driver-cnh').value = '04567891234';
      $('#driver-cnh-cat').value = 'D';
      $('#driver-cnh-valid').value = '2029-06-30';
      $('#driver-status').value = 'Ativo';
      showToast('Exemplo de motorista preenchido (CPF fictício válido).');
    });

    $('#student-autofill-btn').addEventListener('click', function () {
      $('#student-name').value = 'Estudante Exemplo ' + String(state.students.length + 1).padStart(2, '0');
      $('#student-registration').value = '2026-ETE-' + String(state.students.length + 1).padStart(3, '0');
      if (state.schools.length) $('#student-school-id').value = state.schools[0].id;
      $('#student-grade').value = '2º ano EM — Desenvolvimento de Sistemas';
      $('#student-address').value = 'Rua Exemplo, 120';
      $('#student-bairro').value = 'São Cristóvão';
      $('#student-guardian').value = 'Responsável Exemplo';
      $('#student-guardian-phone').value = '(87) 99000-0000';
      const route = state.routes[0];
      if (route) {
        $('#student-route-id').value = route.id;
        updateStopSuggestions();
        $('#student-stop').value = route.stops[0].name;
      }
      showToast('Exemplo de aluno preenchido.');
    });

    $('#school-autofill-btn').addEventListener('click', function () {
      const landmark = LANDMARKS[landmarkCursor % LANDMARKS.length];
      landmarkCursor += 1;
      $('#school-name').value = 'Escola Municipal ' + landmark.bairro + ' (exemplo)';
      $('#school-address').value = 'Rua Exemplo, 250';
      $('#school-bairro').value = landmark.bairro;
      $('#school-phone').value = '(87) 3821-0000';
      $('#school-manager').value = 'Coordenação Exemplo';
      $('#school-status').value = 'Ativa';
      $('#school-lat').value = landmark.lat;
      $('#school-lng').value = landmark.lng;
      showToast('Exemplo de escola preenchido.');
    });

    // Máscaras
    [['driver-cpf', maskCpf], ['driver-phone', maskPhone], ['student-guardian-phone', maskPhone], ['school-phone', maskPhone], ['vehicle-plate', maskPlate]].forEach(function (pair) {
      const input = document.getElementById(pair[0]);
      if (input) input.addEventListener('input', function (event) { event.target.value = pair[1](event.target.value); });
    });
    $('#driver-cnh').addEventListener('input', function (event) {
      event.target.value = event.target.value.replace(/\D/g, '').slice(0, 11);
    });

    // Filtros e buscas
    $('#route-search-input').addEventListener('input', renderRoutesTable);
    $('#route-status-filter').addEventListener('change', renderRoutesTable);
    $('#vehicle-search-input').addEventListener('input', renderVehiclesTable);
    $('#vehicle-status-filter').addEventListener('change', renderVehiclesTable);
    $('#driver-search-input').addEventListener('input', renderDriversTable);
    $('#driver-status-filter').addEventListener('change', renderDriversTable);
    $('#student-search-input').addEventListener('input', renderStudentsTable);
    $('#student-school-filter').addEventListener('change', renderStudentsTable);
    $('#student-route-filter').addEventListener('change', renderStudentsTable);
    $('#school-search-input').addEventListener('input', renderSchoolsTable);
    $('#student-route-id').addEventListener('change', updateStopSuggestions);

    // Área do motorista
    $('#driver-session-select').addEventListener('change', function (event) {
      state.settings.selectedDriverId = event.target.value;
      Storage.save(state);
      renderDriverArea();
    });

    // Configurações
    $('#cfg-restore-demo-btn').addEventListener('click', function () {
      confirmAction({
        title: 'Restaurar dados de demonstração',
        message: 'Todos os cadastros atuais serão substituídos pelos dados fictícios originais.',
        confirmLabel: 'Restaurar',
        danger: false,
        onConfirm: function () {
          state = Storage.reset();
          setSimSpeed(Number(state.settings.simSpeed) || 1, false);
          renderSettings();
          showToast('Dados de demonstração restaurados.');
        },
      });
    });
    $('#dash-reset-demo-btn').addEventListener('click', function () {
      confirmAction({
        title: 'Restaurar dados demo',
        message: 'Deseja substituir os cadastros atuais pelos dados fictícios originais?',
        confirmLabel: 'Restaurar',
        danger: false,
        onConfirm: function () {
          state = Storage.reset();
          renderDashboard();
          showToast('Dados de demonstração restaurados.');
        },
      });
    });
    $('#cfg-export-json-btn').addEventListener('click', exportJson);
    $('#cfg-import-json-btn').addEventListener('click', function () {
      $('#cfg-import-file').click();
    });
    $('#cfg-import-file').addEventListener('change', function (event) {
      const file = event.target.files && event.target.files[0];
      if (file) importJson(file);
      event.target.value = '';
    });
    $('#cfg-clear-all-btn').addEventListener('click', function () {
      confirmAction({
        title: 'Limpar todos os dados',
        message: 'Esta ação remove todos os cadastros armazenados neste navegador. Não pode ser desfeita.',
        confirmLabel: 'Limpar dados',
        onConfirm: function () {
          state = Storage.clear();
          renderSettings();
          showToast('Base local limpa.');
        },
      });
    });
    $('#cfg-save-prefs-btn').addEventListener('click', function () {
      setSimSpeed(Number($('#cfg-sim-speed').value), false);
      const provider = $('#cfg-map-provider').value;
      usingGoogle = provider === 'google';
      state.settings.mapProvider = provider;
      Storage.save(state);
      showToast('Preferências salvas.');
    });

    $('#print-reports-btn').addEventListener('click', function () {
      window.print();
    });

    // Busca global
    $('#search-open-btn').addEventListener('click', openSearch);
    $('#search-overlay').addEventListener('click', function (event) {
      if (event.target === $('#search-overlay')) closeSearch();
    });
    $('#search-input').addEventListener('input', function (event) {
      renderSearchResults(event.target.value);
    });
    $('#search-input').addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        searchIndex = Math.min(searchResults.length - 1, searchIndex + 1);
        renderSearchResults($('#search-input').value);
        highlightSearch();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        searchIndex = Math.max(0, searchIndex - 1);
        renderSearchResults($('#search-input').value);
        highlightSearch();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        selectSearchResult(searchIndex);
      }
    });

    // Modal
    $('#modal-close-btn').addEventListener('click', closeModal);
    $('#app-modal').addEventListener('click', function (event) {
      if (event.target === $('#app-modal')) closeModal();
    });

    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
      if (event.key === 'Escape') {
        if (!$('#search-overlay').hidden) closeSearch();
        else if (!$('#app-modal').hidden) closeModal();
        else if (!$('#mobile-nav-drawer').hidden) closeMobileMenu();
      }
      if (event.key === 'Tab' && !$('#app-modal').hidden) {
        const focusable = $$('button, [href], input, select, textarea', $('#app-modal')).filter((el) => !el.disabled);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  function highlightSearch() {
    $$('.search-result').forEach((button, index) => button.classList.toggle('is-selected', index === searchIndex));
    const selected = $('.search-result.is-selected');
    if (selected) selected.scrollIntoView({ block: 'nearest' });
  }

  function openHelp() {
    openModal({
      title: 'Como usar o ÔnibusRota Escolar',
      wide: true,
      bodyHtml:
        '<div class="detail-grid">' +
        '<div class="detail-item"><span class="detail-label">Acompanhar ônibus</span><p class="detail-value">Escolha o aluno, o bairro e o número do ônibus. O sistema mostra a posição simulada, a previsão de chegada e os pontos alternativos.</p></div>' +
        '<div class="detail-item"><span class="detail-label">Linhas e horários</span><p class="detail-value">Mapa interativo com rotas, escolas e paradas. Controle a velocidade da simulação e alterne para o Google Maps se necessário.</p></div>' +
        '<div class="detail-item"><span class="detail-label">Área do motorista</span><p class="detail-value">Selecione o condutor, inicie a viagem, registre as paradas e confirme os embarques dos alunos.</p></div>' +
        '<div class="detail-item"><span class="detail-label">Gestão (ADM)</span><p class="detail-value">Acesso de exemplo: admin@arcorota.demo · senha adm2026. Gerencie rotas, veículos, motoristas, alunos, escolas e relatórios.</p></div>' +
        '<div class="detail-item"><span class="detail-label">Busca rápida</span><p class="detail-value">Use Ctrl + K (ou Cmd + K) para pesquisar qualquer cadastro e abrir a ficha correspondente.</p></div>' +
        '<div class="detail-item"><span class="detail-label">Apresentação</span><p class="detail-value">O botão "Apresentação" no cabeçalho abre, em outra aba, os 20 tópicos do projeto explicados em slides.</p></div>' +
        '</div>' +
        '<p class="panel-meta" style="margin-top: 16px">Este é um ambiente demonstrativo acadêmico: os dados são fictícios e ficam apenas neste navegador.</p>',
      actions: [{ label: 'Entendi', variant: 'btn-primary', onClick: closeModal }],
    });
  }

  // ==================== 23. INICIALIZAÇÃO ====================
  function init() {
    bindEvents();
    syncAdminUI();
    setSimSpeed(Number(state.settings.simSpeed) || 1, false);
    state.routes.forEach((route) => ensureSim(route));

    const hashView = (window.location.hash || '').replace('#', '');
    const initialView = VIEW_LABELS[hashView] ? hashView : 'area-aluno';
    navigateTo(initialView);

    if (typeof window.L === 'undefined') {
      console.warn('Leaflet não carregado: o mapa usará a alternativa do Google Maps.');
    }

    if (!rafId) rafId = window.requestAnimationFrame(simulationFrame);
    window.setInterval(function () {
      if (currentView === 'mapa') renderFleetPanel();
    }, 4000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
