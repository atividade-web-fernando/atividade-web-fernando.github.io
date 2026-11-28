
const num_concluidas = document.querySelector('#num_concluídas');
const total_tarefas = document.querySelector('#total_tarefas');
const porcentagem_progresso = document.querySelector('#porcentagem_progresso');

const form_tarefa = document.querySelector('#form_tarefa');
const titulo_tarefa = document.querySelector('#titulo_tarefa');
const descricao_tarefa = document.querySelector('#descricao_tarefa');
const prazo_tarefa = document.querySelector('#prazo_tarefa');
const adicionar = document.querySelector('#adicionar');

const todas = document.querySelector('#todas');
const pendentes = document.querySelector('#pendentes');
const finalizadas = document.querySelector('#finalizadas');

const lista_tarefas = document.querySelector('#lista_tarefas');

const compartilhar_link = document.querySelector('#compartilhar_link');
const importar_arquivo = document.querySelector('#importar_arquivo');
const exportar_arquivo = document.querySelector('#exportar_arquivo');

const notificacoes = document.querySelector('#notificacoes');
const vibracao = document.querySelector('#vibracao');
const som = document.querySelector('#som');

const mensagem = document.querySelector('#mensagem');

const abrir_adicionar = document.querySelector('#abrir_adicionar');
const fechar_adicionar = document.querySelector('#fechar_adicionar');
const janela_adicionar = document.querySelector('#janela_adicionar');
const titulo_janela = document.querySelector('#titulo_janela');

const abrir_configuracoes = document.querySelector('#abrir_configuracoes');
const fechar_configuracoes = document.querySelector('#fechar_configuracoes');
const janela_configuracoes = document.querySelector('#janela_configuracoes');

const abrir_compartilhamento = document.querySelector('#abrir_compartilhamento');
const fechar_compartilhamento = document.querySelector('#fechar_compartilhamento');
const janela_compartilhamento = document.querySelector('#janela_compartilhamento');

let tarefas= []; //lista de todas as tarefas
let tarefa_editando = null; //variável para saber qual é a tarefa que está sendo editada, se está NULL, não tem nenhuma tarefa sendo editada
let filtro_atual = 'todas';

let tempo_mensagem; //tempo da mensagem temporária
let mensagem_anterior; //lembrar aonde a última mensagem está no html

try { //try - sintaxe nova
    let tarefas_salvas = localStorage.getItem('tarefas'); //localstorage - sintaxe nova

    if(tarefas_salvas !== null){
        let dados = JSON.parse(tarefas_salvas);

        if(Array.isArray(dados)){
            tarefas = dados;
        }
    }
}
catch (erro){ //catch - sintaxe nova
    mostrar_mensagem('Não foi possível recuperar as tarefas salvas...');
}

abrir_adicionar.addEventListener('click', function(){ //abre a janela de add tarefa
    janela_adicionar.showModal(); //showmodal - sintaxe nova
    tarefa_editando = null;
    form_tarefa.reset();
    titulo_janela.textContent = 'Nova tarefa';
    adicionar.textContent = 'Adicionar tarefa';
});

fechar_adicionar.addEventListener('click', function(){ //fecha a janela de add tarefa
    janela_adicionar.close(); //close - sintaxe nova
});

abrir_configuracoes.addEventListener('click', function(){ //abre a janela de configurações
    janela_configuracoes.showModal();
});

fechar_configuracoes.addEventListener('click', function(){ //fecha a janela de configurações
    janela_configuracoes.close();
});

abrir_compartilhamento.addEventListener('click', function(){ //abre a janela de compartilhamento
    janela_compartilhamento.showModal();
});

fechar_compartilhamento.addEventListener('click', function(){ //fecha a janela de compartilhamento
    janela_compartilhamento.close();
});

form_tarefa.addEventListener('submit', function(evento) { //envia os dados da tarefa pra lista
    evento.preventDefault();

    let titulo = titulo_tarefa.value.trim();
    let descricao = descricao_tarefa.value.trim();
    let prazo = prazo_tarefa.value;

    if(titulo == ''){
        mostrar_mensagem('Digite um título para a sua tarefa!');
    }
    else{
        if(prazo != '' && (tarefa_editando === null || prazo !== tarefas[tarefa_editando].prazo)){
            let data_prazo = new Date(prazo);
            let agora = new Date();

            let limite = new Date();
            limite.setFullYear(limite.getFullYear() + 5); //getFullYear - sintaxe nova

            if(isNaN(data_prazo.getTime()) || data_prazo <= agora){
                mostrar_mensagem('Escolha uma data e hora futuras.');
                return;
            }

            if(data_prazo > limite){
                mostrar_mensagem('Escolha um prazo de até 5 anos.');
                return;
            }
        }

        if(tarefa_editando !== null){ //se tarefa_editando não é NULL, significa que o cliente está editando alguma tarefa,
                                      //assim não é adicionado nenhuma outra tarefa, e sim, editada a tarefa da posição da variável
            tarefas[tarefa_editando].titulo = titulo;
            tarefas[tarefa_editando].descricao = descricao;
            tarefas[tarefa_editando].prazo = prazo;
            enviar_notificacao('Tarefa editada: ' + titulo);
            efeito_sonoro(500);
            iniciar_vibracao();
        }
        else{
            let tarefa = {
                titulo: titulo,
                descricao: descricao,
                concluida: false,
                data_criacao: new Date().toISOString(),
                prazo: prazo
            };

            tarefas.push(tarefa);
            enviar_notificacao('Tarefa adicionada: ' + titulo);
            efeito_sonoro(440, 'adicionar');
            iniciar_vibracao();
        }

        atualizar_barra_progresso();
        mostrar_tarefas();
        console.log(tarefas); //remover depois

        form_tarefa.reset(); //reset - sintaxe nova
        janela_adicionar.close();

        let texto_confirmacao;

        if(tarefa_editando !== null){
            texto_confirmacao = 'Tarefa editada!';
        }
        else{
            texto_confirmacao = 'Tarefa adicionada!';
        }

        if(prazo != ''){
            let diferenca = new Date(prazo).getTime() - Date.now();

            if (diferenca <= 0){
                texto_confirmacao += ' O prazo já passou.';
            }
            else{
                let horas_totais = Math.floor(diferenca / (1000 * 60 * 60));
                let dias = Math.floor(horas_totais / 24);
                let horas = horas_totais % 24;

                if(horas_totais == 0){
                    texto_confirmacao += ' Falta menos de 1 hora.';
                }
                else {
                    let palavra_dia = 'dias';
                    let palavra_hora = 'horas';

                    if (dias == 1) {
                        palavra_dia = 'dia';
                    }

                    if (horas == 1) {
                        palavra_hora = 'hora';
                    }

                    texto_confirmacao += ' Faltam ' + dias + ' ' + palavra_dia +
                        ' e ' + horas + ' ' + palavra_hora + '.';
                }
            }
        }

        mostrar_mensagem(texto_confirmacao);

        salvar_tarefas();
        tarefa_editando = null;
    }
});

function mostrar_tarefas() {
    lista_tarefas.innerHTML = '';

    for(let i = 0; i < tarefas.length; i++){
        if(filtro_atual == 'pendentes' && tarefas[i].concluida){
            continue; //continue - sintaxe nova
        }

        if(filtro_atual == 'finalizadas' && !tarefas[i].concluida){
            continue;
        }

        let bloco_tarefa = document.createElement('div');
        bloco_tarefa.classList.add('tarefa');

        let checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = tarefas[i].concluida;
        checkbox.setAttribute('aria-label', 'Concluir tarefa: ' + tarefas[i].titulo);
        if (tarefas[i].concluida){
            bloco_tarefa.classList.add('concluida');
        }
        checkbox.addEventListener('change', function(){ //atualiza o bloco ao clicar no checkbox
            tarefas[i].concluida = checkbox.checked;
            if (checkbox.checked) {
                mostrar_mensagem('Tarefa concluída!');
            }
            else {
                mostrar_mensagem('Tarefa marcada como pendente.');
            }
            salvar_tarefas();
            atualizar_barra_progresso();

            if(checkbox.checked){
                bloco_tarefa.classList.add('concluida');
                enviar_notificacao('Tarefa concluída: ' + tarefas[i].titulo);
                efeito_sonoro(600);
                iniciar_vibracao()
            }
            else{
                bloco_tarefa.classList.remove('concluida');
            }

            if (filtro_atual != 'todas') {
                mostrar_tarefas();
            }
        });
        bloco_tarefa.addEventListener('click', function(evento){ //atualiza o bloco ao clicar no próprio bloco
            if(evento.target !== checkbox && !evento.target.closest('button')){
                checkbox.click();
            }
        });

        let titulo = document.createElement('h3');
        titulo.textContent = tarefas[i].titulo;

        let descricao = document.createElement('p');
        descricao.textContent = tarefas[i].descricao;

        let data_criacao = new Date(tarefas[i].data_criacao); 

        let data = data_criacao.toLocaleDateString('pt-BR'); //funções localDate/LocaleTime - sintaxe nova
        let hora = data_criacao.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        });

        let data_tarefa = document.createElement('p');
        data_tarefa.classList.add('data_tarefa');
        data_tarefa.textContent = 'Adicionada em ' + data + ' às ' + hora;

        let botoes_tarefa = document.createElement('div');
        botoes_tarefa.classList.add('botoes_tarefa');

        let editar = document.createElement('button');
        editar.textContent = 'Editar';

        editar.addEventListener('click', function(){
            tarefa_editando = i;

            titulo_tarefa.value = tarefas[i].titulo;
            descricao_tarefa.value = tarefas[i].descricao;
            prazo_tarefa.value = tarefas[i].prazo || '';

            titulo_janela.textContent = 'Editar tarefa';
            adicionar.textContent = 'Salvar alterações';

            janela_adicionar.showModal();
        });

        let excluir = document.createElement('button');
        excluir.textContent = 'Excluir';
        excluir.classList.add('excluir');

        excluir.addEventListener('click', function(){
            let confirmacao = confirm('Deseja excluir esta tarefa?'); //confirm - sintaxe nova
            let titulo_excluido = tarefas[i].titulo

            if(confirmacao){
                tarefas.splice(i, 1); //splice - sintaxe nova
                mostrar_mensagem('Tarefa excluída!');
                salvar_tarefas();
                mostrar_tarefas();
                atualizar_barra_progresso();
                enviar_notificacao('Tarefa excluída: ' + titulo_excluido);
                efeito_sonoro(350);
                iniciar_vibracao();
            }
        });

        let copiar = document.createElement('button');
        copiar.textContent = 'Copiar';

        copiar.addEventListener('click', async function(){
            let texto = 'Tarefa: ' + tarefas[i].titulo;

            if(tarefas[i].descricao != ''){
                texto += '\nDescrição: ' + tarefas[i].descricao;
            }

            if(tarefas[i].concluida){
                texto += '\nStatus: Concluída';
            }
            else{
                texto += '\nStatus: Pendente';
            }

            try {
                await navigator.clipboard.writeText(texto);
                mostrar_mensagem('Tarefa copiada!');
            }
            catch (erro){
                mostrar_mensagem('Não foi possível copiar a tarefa.');
            }
        });

        botoes_tarefa.appendChild(copiar); //adiciona o botão copiar dentro da div de botões
        botoes_tarefa.appendChild(editar); //adiciona o botão editar dentro da div de botões
        botoes_tarefa.appendChild(excluir); //adiciona o botão excluir dentro da div de botões
        bloco_tarefa.appendChild(checkbox); //adiciona o checkbox dentro do bloco
        bloco_tarefa.appendChild(titulo); //adiciona o título dentro do bloco
        bloco_tarefa.appendChild(descricao); //adiciona a descrição dentro do bloco
        bloco_tarefa.appendChild(data_tarefa); //adiciona a data dentro do bloco

        if(typeof tarefas[i].prazo == 'string' && tarefas[i].prazo != ''){
            let data_prazo = new Date(tarefas[i].prazo);

            if(!isNaN(data_prazo.getTime())){
                let data = data_prazo.toLocaleDateString('pt-BR');

                let hora = data_prazo.toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit'
                });

                let prazo = document.createElement('p');
                prazo.classList.add('data_tarefa');
                prazo.textContent = 'Prazo: ' + data + ' às ' + hora;

                bloco_tarefa.appendChild(prazo);
            }
        }

        bloco_tarefa.appendChild(botoes_tarefa); //adiciona a div de botões dentro do bloco
        lista_tarefas.appendChild(bloco_tarefa); //adiciona o bloco dentro da lista //appendchild - sintaxe nova
    }
}

function atualizar_barra_progresso(){
    let total = tarefas.length;
    let concluidas = 0;
    let porcentagem = 0;

    for(let i = 0; i < tarefas.length; i++){
        if(tarefas[i].concluida){
            concluidas++;
        }
    }

    if(total > 0){
        porcentagem = (concluidas / total) * 100;
    }

    num_concluidas.textContent = concluidas;
    total_tarefas.textContent = total;
    porcentagem_progresso.style.width = porcentagem + '%';
}

function atualizar_filtros(){
    todas.classList.remove('ativo');
    pendentes.classList.remove('ativo');
    finalizadas.classList.remove('ativo');

    if(filtro_atual == 'todas'){
        todas.classList.add('ativo');
    }
    else if(filtro_atual == 'pendentes'){
        pendentes.classList.add('ativo');
    }
    else{
        finalizadas.classList.add('ativo');
    }
}

todas.addEventListener('click', function(){
    filtro_atual = 'todas';
    atualizar_filtros();
    mostrar_tarefas();
});

pendentes.addEventListener('click', function(){
    filtro_atual = 'pendentes';
    atualizar_filtros();
    mostrar_tarefas();
});

finalizadas.addEventListener('click', function(){
    filtro_atual = 'finalizadas';
    atualizar_filtros();
    mostrar_tarefas();
});

function salvar_tarefas(){ //feita para não perder as tarefas ao atualizar a página
    try {
        let tarefas_em_texto = JSON.stringify(tarefas);
        localStorage.setItem('tarefas', tarefas_em_texto);
    }
    catch(erro){
        mostrar_mensagem('Não foi possível salvar as tarefas neste navegador.');
    }
}

// async function efeito_sonoro(frequencia) {
//     if(!som.checked){
//         return;
//     }

//     const audio = new AudioContext();
//     const oscillator = audio.createOscillator();
//     oscillator.frequency.value = frequencia;
//     oscillator.connect(audio.destination);
//     oscillator.start();
//     oscillator.stop(audio.currentTime + 0.18);
//     oscillator.onended = () => audio.close();
// }

async function efeito_sonoro(frequencia, tipo){ //função para todos os efeitos sonoros do site
    if (!som.checked){
        return;
    }

    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();

    let inicio = audio.currentTime;

    let duracao = 0.18;

    oscillator.frequency.setValueAtTime(frequencia, inicio);

    if (tipo == 'adicionar') {
        duracao = 0.24;

        oscillator.frequency.setValueAtTime(
            frequencia * 1.25,
            inicio + 0.08
        );

        oscillator.frequency.setValueAtTime(
            frequencia * 1.5,
            inicio + 0.16
        );
    }
    else {
        oscillator.frequency.setValueAtTime(
            frequencia * 1.25,
            inicio + 0.08
        );
    }

    volume.gain.setValueAtTime(0, inicio);
    volume.gain.linearRampToValueAtTime(0.1, inicio + 0.01);
    volume.gain.linearRampToValueAtTime(0, inicio + duracao);

    oscillator.connect(volume);
    volume.connect(audio.destination);

    oscillator.start(inicio);
    oscillator.stop(inicio + duracao);

    oscillator.onended = function(){
        audio.close();
    };
}

function iniciar_vibracao(){
    if(vibracao.checked && 'vibrate' in navigator){
        navigator.vibrate(150);
    }
}

async function enviar_notificacao(texto){
    if(!notificacoes.checked){
        return;
    }

    if(!('Notification' in window)){
        notificacoes.checked = false;
        mostrar_mensagem('Notificações não suportadas.');
        return;
    }

    try {
        const permissao = await Notification.requestPermission();

        if(permissao === 'granted' && notificacoes.checked){ 
            new Notification('Lista de Tarefas',{
                body: texto
            });
        }
        else if(permissao !== 'granted'){
            notificacoes.checked = false;
            mostrar_mensagem('A permissão para notificações não foi concedida.');
        }
    }
    catch(erro){
        notificacoes.checked = false;
        mostrar_mensagem('Não foi possível exibir a notificação neste navegador.');
    }
}

notificacoes.addEventListener('change', function(){
    if(notificacoes.checked){
        enviar_notificacao('Notificações ativadas!');
    }
});

compartilhar_link.addEventListener('click', async function(){
    let texto = 'Olá! Esse site eu uso para fazer minhas listas diárias. Dê uma olhada:\n'
        + window.location.href;

    try {
        await navigator.clipboard.writeText(texto);
        mostrar_mensagem('Link copiado!');
    }
    catch (erro) {
        mostrar_mensagem('Não foi possível copiar o link.');
    }
});

exportar_arquivo.addEventListener('click', function(){
    if(tarefas.length == 0){
        mostrar_mensagem('Não há tarefas disponíveis para exportar.');
        return;
    }

    let conteudo = JSON.stringify(tarefas, null, 4); //stringify - sintaxe nova

    let arquivo = new Blob([conteudo], { //blob - sintaxe nova
        type: 'application/json'
    });

    let url = URL.createObjectURL(arquivo); //createobjecturl - sintaxe nova

    let link = document.createElement('a');
    link.href = url;
    link.download = 'minhas_tarefas.json';

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(function() {
        URL.revokeObjectURL(url);
    }, 1000);
});

importar_arquivo.addEventListener('change', async function(){
    let arquivo = importar_arquivo.files[0];

    if (!arquivo){
        return;
    }

    try {
        let conteudo = await arquivo.text();
        let tarefas_importadas = JSON.parse(conteudo);

        if (!Array.isArray(tarefas_importadas)){
            mostrar_mensagem('O arquivo deve conter uma lista de tarefas.');
            return;
        }

        for (let i = 0; i < tarefas_importadas.length; i++){
            let tarefa = tarefas_importadas[i];

            if(!tarefa || typeof tarefa.titulo != 'string' || tarefa.titulo.trim() == '' || typeof tarefa.descricao != 'string' || typeof tarefa.concluida != 'boolean' || typeof tarefa.data_criacao != 'string' || isNaN(Date.parse(tarefa.data_criacao))){ //isnan - sintaxe nova
                mostrar_mensagem('O arquivo contém uma tarefa inválida.');
                return;
            }

            if(tarefa.prazo !== undefined){
                if(typeof tarefa.prazo != 'string'){
                    mostrar_mensagem('O arquivo contém um prazo inválido.');
                    return;
                }

                if(tarefa.prazo != ''){
                    let campo_teste = document.createElement('input');
                    campo_teste.type = 'datetime-local';
                    campo_teste.value = tarefa.prazo;

                    if (campo_teste.value == ''){
                        mostrar_mensagem('O arquivo contém um prazo inválido.');
                        return;
                    }
                }
            }
        }

        for (let i = 0; i < tarefas_importadas.length; i++) {
            tarefas.push(tarefas_importadas[i]);
        }

        filtro_atual = 'todas';
        atualizar_filtros();
        mostrar_tarefas();
        atualizar_barra_progresso();

        mostrar_mensagem('Tarefas importadas!');
        salvar_tarefas();
    }
    catch (erro) {
        mostrar_mensagem('Não foi possível ler o arquivo JSON.');
    }
    finally { //finally - sintaxe nova
        importar_arquivo.value = '';
    }
});

function mostrar_mensagem(texto){
    clearTimeout(tempo_mensagem);

    if(mensagem_anterior){
        mensagem_anterior.textContent = '';
    }

    let janela_aberta = document.querySelector('dialog[open]');
    let destino = mensagem;

    if(janela_aberta){
        destino = janela_aberta.querySelector('.mensagem_dialogo');
    }

    destino.textContent = texto;
    mensagem_anterior = destino;

    tempo_mensagem = setTimeout(function(){
        destino.textContent = '';
    }, 3000);
}

atualizar_filtros(); //sempre carregam os dados quando a página é atualizadd
mostrar_tarefas(); //sempre carregam os dados quando a página é atualizadd
atualizar_barra_progresso(); //sempre carregam os dados quando a página é atualizadd