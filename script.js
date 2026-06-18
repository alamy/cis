/**
 * ================================
 * AVALIAÇÃO DE PERFIL COMPORTAMENTAL
 * Script Principal - script.js
 * ================================
 * 
 * Esta aplicação permite que os usuários façam uma avaliação
 * de perfil comportamental através de um fluxo guiado (wizard).
 * 
 * Funcionalidades:
 * - Carregamento dinâmico de perguntas a partir de db.json
 * - Navegação entre telas com animações
 * - Cálculo de pontuações em tempo real
 * - Exibição de gráfico de resultados
 * - Responsividade completa
 */

/* ================================
   VARIÁVEL GLOBAL PARA DADOS
   ================================ */
let assessmentData = null;

/* ================================
   FUNÇÃO: Carregar Dados do db.json
   ================================ */
async function loadAssessmentData() {
  try {
    // Faz a requisição para carregar o arquivo db.json
    const response = await fetch('db.json');
    
    // Verifica se a requisição foi bem-sucedida
    if (!response.ok) {
      throw new Error(`Erro ao carregar db.json: ${response.status}`);
    }
    
    // Converte a resposta para JSON
    assessmentData = await response.json();
    
    console.log('✓ Dados carregados com sucesso!', assessmentData);
    
    // Inicializa a aplicação após carregar os dados
    initializeApp();
    
  } catch (error) {
    // Trata erros de carregamento
    console.error('✗ Erro ao carregar dados:', error);
    alert('Erro ao carregar a avaliação. Por favor, recarregue a página.');
  }
}

/* ================================
   ESTADO DA APLICAÇÃO
   ================================ */
const appState = {
  // Rastreia a pergunta atual (0-indexed)
  currentQuestion: 0,
  
  // Armazena as respostas do usuário
  responses: [],
  
  // Armazena as pontuações por perfil
  scores: {
    executor: 0,
    criativo: 0,
    analitico: 0,
    comunicador: 0
  },
  
  // Rastreia qual opção foi selecionada na pergunta atual
  selectedOption: null,
  
  // Armazena os resultados finais
  results: null,
  
  // Armazena as perguntas selecionadas para este questionário
  selectedQuestions: []
};

/* ================================
   ELEMENTOS DO DOM
   ================================ */
const domElements = {
  // Telas
  introScreen: document.getElementById('introScreen'),
  assessmentScreen: document.getElementById('assessmentScreen'),
  resultScreen: document.getElementById('resultScreen'),
  
  // Botões
  startBtn: document.getElementById('startBtn'),
  nextBtn: document.getElementById('nextBtn'),
  retakeBtn: document.getElementById('retakeBtn'),
  
  // Conteúdo da avaliação
  currentQuestion: document.getElementById('currentQuestion'),
  totalQuestions: document.getElementById('totalQuestions'),
  progressFill: document.getElementById('progressFill'),
  progressPercent: document.getElementById('progressPercent'),
  questionText: document.getElementById('questionText'),
  optionsContainer: document.getElementById('optionsContainer'),
  
  // Conteúdo dos resultados
  primaryIcon: document.getElementById('primaryIcon'),
  primaryProfileName: document.getElementById('primaryProfileName'),
  primaryProfileDesc: document.getElementById('primaryProfileDesc'),
  secondaryIcon: document.getElementById('secondaryIcon'),
  secondaryProfileName: document.getElementById('secondaryProfileName'),
  secondaryProfileDesc: document.getElementById('secondaryProfileDesc'),
  chartBars: document.getElementById('chartBars'),
  interpretationText: document.getElementById('interpretationText')
};

/* ================================
   FUNÇÃO: Selecionar Perguntas Aleatórias
   ================================ */
function selectRandomQuestions() {
  // Define quantas perguntas selecionar
  const numQuestionsToSelect = assessmentData.resultCalculation.questionsPerAssessment || 10;
  
  // Cria uma cópia do array de perguntas
  const questionsCopy = [...assessmentData.questions];
  
  // Array para armazenar as perguntas selecionadas
  const randomQuestions = [];
  
  // Seleciona aleatoriamente sem repetição
  for (let i = 0; i < numQuestionsToSelect && questionsCopy.length > 0; i++) {
    // Gera um índice aleatório
    const randomIndex = Math.floor(Math.random() * questionsCopy.length);
    
    // Adiciona a pergunta selecionada ao array de resultado
    randomQuestions.push(questionsCopy[randomIndex]);
    
    // Remove a pergunta selecionada do array de cópia
    questionsCopy.splice(randomIndex, 1);
  }
  
  return randomQuestions;
}
document.addEventListener('DOMContentLoaded', function() {
  // Carrega os dados do db.json antes de inicializar a aplicação
  loadAssessmentData();
});

/* ================================
   FUNÇÃO: Inicializar Aplicação
   ================================ */
function initializeApp() {
  // Seleciona as perguntas aleatórias
  appState.selectedQuestions = selectRandomQuestions();
  
  // Define o total de perguntas
  domElements.totalQuestions.textContent = appState.selectedQuestions.length;
  
  // Adiciona event listeners
  domElements.startBtn.addEventListener('click', startAssessment);
  domElements.nextBtn.addEventListener('click', nextQuestion);
  domElements.retakeBtn.addEventListener('click', restartAssessment);
}

/* ================================
   FUNÇÃO: Iniciar Avaliação
   ================================ */
function startAssessment() {
  // Seleciona novas 10 perguntas aleatoriamente
  appState.selectedQuestions = selectRandomQuestions();
  
  // Reseta o estado da aplicação
  appState.currentQuestion = 0;
  appState.responses = [];
  appState.scores = {
    executor: 0,
    criativo: 0,
    analitico: 0,
    comunicador: 0
  };
  appState.selectedOption = null;
  appState.results = null;
  
  // Atualiza o total de perguntas na tela
  domElements.totalQuestions.textContent = appState.selectedQuestions.length;
  
  // Transiciona para a tela de avaliação
  switchScreen('assessment');
  
  // Renderiza a primeira pergunta
  renderQuestion();
}

/* ================================
   FUNÇÃO: Renderizar Pergunta
   ================================ */
function renderQuestion() {
  // Obtém a pergunta atual do array de perguntas selecionadas
  const question = appState.selectedQuestions[appState.currentQuestion];
  
  // Atualiza o texto da pergunta
  domElements.questionText.textContent = question.text;
  
  // Atualiza o progresso
  const questionNumber = appState.currentQuestion + 1;
  domElements.currentQuestion.textContent = questionNumber;
  
  const progressPercentage = Math.round((questionNumber / appState.selectedQuestions.length) * 100);
  domElements.progressPercent.textContent = progressPercentage + '%';
  domElements.progressFill.style.width = progressPercentage + '%';
  
  // Limpa e renderiza as opções
  domElements.optionsContainer.innerHTML = '';
  domElements.nextBtn.disabled = true;
  appState.selectedOption = null;
  
  question.options.forEach((option) => {
    const optionCard = createOptionCard(option);
    domElements.optionsContainer.appendChild(optionCard);
  });
}

/* ================================
   FUNÇÃO: Criar Card de Opção
   ================================ */
function createOptionCard(option) {
  // Cria o elemento do card
  const card = document.createElement('div');
  card.className = 'option-card';
  
  // Adiciona conteúdo HTML
  card.innerHTML = `
    <div class="option-radio"></div>
    <span class="option-text">${option.text}</span>
  `;
  
  // Adiciona evento de clique
  card.addEventListener('click', function() {
    selectOption(option, card);
  });
  
  return card;
}

/* ================================
   FUNÇÃO: Selecionar Opção
   ================================ */
function selectOption(option, cardElement) {
  // Remove a seleção anterior
  const previousSelected = domElements.optionsContainer.querySelector('.option-card.selected');
  if (previousSelected) {
    previousSelected.classList.remove('selected');
  }
  
  // Marca a opção como selecionada
  cardElement.classList.add('selected');
  
  // Armazena a seleção no estado
  appState.selectedOption = option;
  
  // Habilita o botão "Próxima"
  domElements.nextBtn.disabled = false;
}

/* ================================
   FUNÇÃO: Próxima Pergunta
   ================================ */
function nextQuestion() {
  // Valida se uma opção foi selecionada
  if (!appState.selectedOption) {
    return;
  }
  
  // Armazena a resposta
  appState.responses.push({
    questionId: appState.currentQuestion,
    selectedOption: appState.selectedOption
  });
  
  // Adiciona a pontuação ao perfil correspondente
  const profile = appState.selectedOption.profile;
  const score = appState.selectedOption.score;
  appState.scores[profile] += score;
  
  // Verifica se há mais perguntas (usa o comprimento do array de perguntas selecionadas)
  if (appState.currentQuestion < appState.selectedQuestions.length - 1) {
    // Avança para a próxima pergunta
    appState.currentQuestion++;
    appState.selectedOption = null;
    
    // Renderiza a nova pergunta com animação
    domElements.assessmentScreen.classList.add('exit-animation');
    setTimeout(() => {
      renderQuestion();
      domElements.assessmentScreen.classList.remove('exit-animation');
    }, 300);
  } else {
    // Finaliza a avaliação
    finishAssessment();
  }
}

/* ================================
   FUNÇÃO: Finalizar Avaliação
   ================================ */
function finishAssessment() {
  // Calcula os resultados
  const results = calculateResults();
  appState.results = results;
  
  // Transiciona para a tela de resultados
  switchScreen('result');
  
  // Renderiza os resultados
  renderResults(results);
}

/* ================================
   FUNÇÃO: Calcular Resultados
   ================================ */
function calculateResults() {
  // Calcula o total de pontos
  const totalScore = Object.values(appState.scores).reduce((sum, score) => sum + score, 0);
  
  // Calcula percentuais para cada perfil
  const profileResults = [];
  
  assessmentData.profiles.forEach((profile) => {
    const score = appState.scores[profile.id];
    const percentage = Math.round((score / totalScore) * 100);
    
    profileResults.push({
      ...profile,
      score: score,
      percentage: percentage
    });
  });
  
  // Ordena por pontuação (decrescente)
  profileResults.sort((a, b) => b.score - a.score);
  
  return {
    primaryProfile: profileResults[0],
    secondaryProfile: profileResults[1],
    allProfiles: profileResults,
    totalScore: totalScore
  };
}

/* ================================
   FUNÇÃO: Renderizar Resultados
   ================================ */
function renderResults(results) {
  const primary = results.primaryProfile;
  const secondary = results.secondaryProfile;
  
  // Renderiza o perfil principal
  domElements.primaryIcon.textContent = primary.icon;
  domElements.primaryProfileName.textContent = primary.name;
  domElements.primaryProfileDesc.textContent = primary.description;
  
  // Renderiza o perfil secundário
  domElements.secondaryIcon.textContent = secondary.icon;
  domElements.secondaryProfileName.textContent = secondary.name;
  domElements.secondaryProfileDesc.textContent = secondary.description;
  
  // Renderiza o texto de interpretação
  const interpretation = generateInterpretation(primary, secondary);
  domElements.interpretationText.textContent = interpretation;
  
  // Renderiza o gráfico de barras
  renderChart(results.allProfiles);
}

/* ================================
   FUNÇÃO: Gerar Texto de Interpretação
   ================================ */
function generateInterpretation(primary, secondary) {
  return `Seu perfil predominante é ${primary.name}.\n${primary.description}\n\nSeu perfil secundário é ${secondary.name}, indicando ${secondary.description.toLowerCase()}`;
}

/* ================================
   FUNÇÃO: Renderizar Gráfico
   ================================ */
function renderChart(profiles) {
  // Limpa o container do gráfico
  domElements.chartBars.innerHTML = '';
  
  // Cria as barras do gráfico
  profiles.forEach((profile) => {
    const barElement = createChartBar(profile);
    domElements.chartBars.appendChild(barElement);
  });
}

/* ================================
   FUNÇÃO: Criar Barra do Gráfico
   ================================ */
function createChartBar(profile) {
  // Cria o container da barra
  const barContainer = document.createElement('div');
  barContainer.className = 'chart-bar';
  
  // Cria o header com nome e percentual
  const barHeader = document.createElement('div');
  barHeader.className = 'bar-header';
  barHeader.innerHTML = `
    <span class="bar-name">${profile.name}</span>
    <span class="bar-percentage" style="color: var(--color-${profile.id})">${profile.percentage}%</span>
  `;
  
  // Cria o container da barra preenchida
  const barFillContainer = document.createElement('div');
  barFillContainer.className = 'bar-fill-container';
  
  // Cria o elemento da barra preenchida
  const barFill = document.createElement('div');
  barFill.className = `bar-fill ${profile.id}`;
  
  // Define a largura com animação
  setTimeout(() => {
    barFill.style.width = profile.percentage + '%';
  }, 100);
  
  // Monta a estrutura
  barFillContainer.appendChild(barFill);
  barContainer.appendChild(barHeader);
  barContainer.appendChild(barFillContainer);
  
  return barContainer;
}

/* ================================
   FUNÇÃO: Trocar de Tela
   ================================ */
function switchScreen(screenName) {
  // Oculta todas as telas
  domElements.introScreen.classList.remove('active');
  domElements.assessmentScreen.classList.remove('active');
  domElements.resultScreen.classList.remove('active');
  
  // Mostra a tela selecionada
  switch(screenName) {
    case 'intro':
      domElements.introScreen.classList.add('active');
      break;
    case 'assessment':
      domElements.assessmentScreen.classList.add('active');
      break;
    case 'result':
      domElements.resultScreen.classList.add('active');
      break;
  }
}

/* ================================
   FUNÇÃO: Reiniciar Avaliação
   ================================ */
function restartAssessment() {
  // Seleciona novas 10 perguntas aleatoriamente
  appState.selectedQuestions = selectRandomQuestions();
  
  // Atualiza o total de perguntas
  domElements.totalQuestions.textContent = appState.selectedQuestions.length;
  
  // Reseta o estado
  appState.currentQuestion = 0;
  appState.responses = [];
  appState.scores = {
    executor: 0,
    criativo: 0,
    analitico: 0,
    comunicador: 0
  };
  appState.selectedOption = null;
  appState.results = null;
  
  // Retorna à tela de introdução
  switchScreen('intro');
}

/**
 * ================================
 * FIM DO SCRIPT
 * ================================
 * 
 * A aplicação está pronta para uso.
 * Abra o arquivo index.html em qualquer navegador.
 * 
 * Funcionalidades implementadas:
 * ✓ Fluxo de avaliação guiado (wizard)
 * ✓ Uma pergunta por vez
 * ✓ Opções de resposta em cards interativos
 * ✓ Barra de progresso dinâmica
 * ✓ Cálculo automático de pontuações
 * ✓ Resultados com gráfico de barras
 * ✓ Perfis principais e secundários
 * ✓ Animações suaves
 * ✓ Design responsivo
 * ✓ Código bem comentado
 */
