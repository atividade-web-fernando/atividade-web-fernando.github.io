
const num_concluidas = document.querySelector('#num_concluídas');
const total_tarefas = document.querySelector('#total_tarefas');
const porcentagem_progresso = document.querySelector('#porcentagem_progresso');

const form_tarefa = document.querySelector('#form_tarefa');
const titulo_tarefa = document.querySelector('#titulo_tarefa');
const descricao_tarefa = document.querySelector('#descricao_tarefa');
const adicionar = document.querySelector('#adicionar');

const todas = document.querySelector('#todas');
const pendentes = document.querySelector('#pendentes');
const finalizadas = document.querySelector('#finalizadas');

const lista_tarefas = document.querySelector('#lista_tarefas');

const compartilhar_lista = document.querySelector('#compartilhar_lista');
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

let tarefas = [];
let filtro_atual = "todas";
let tarefa_editando = null;
let tempo_mensagem;
let elemento_mensagem;
let contexto_audio;

try{
    let tarefas_salvas = JSON.parse(localStorage.getItem("tarefas"));

    if(Array.isArray(tarefas_salvas)){
        tarefas = tarefas_salvas;
    }
}
catch(erro){
    tarefas = [];
}

function mostrar_mensagem(texto){

    clearTimeout(tempo_mensagem);

    if(elemento_mensagem){
        elemento_mensagem.textContent = "";
    }

    let janela_aberta = document.querySelector("dialog[open]");

    if(janela_aberta){
        elemento_mensagem = janela_aberta.querySelector(".mensagem_dialogo");
    }
    else{
        elemento_mensagem = mensagem;
    }

    elemento_mensagem.textContent = texto;

    tempo_mensagem = setTimeout(function(){

        elemento_mensagem.textContent = "";

    }, 3000);
}

function salvar_tarefas(){

    try{
        localStorage.setItem("tarefas", JSON.stringify(tarefas));
    }
    catch(erro){
        mostrar_mensagem("Não foi possível salvar as tarefas.");
    }
}

function atualizar_progresso(){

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

    porcentagem_progresso.style.width = porcentagem + "%";
}

async function emitir_som(frequencia){

    if(som.checked){

        try{

            const AudioContext = window.AudioContext || window.webkitAudioContext;

            if(!AudioContext){
                return;
            }

            if(!contexto_audio){
                contexto_audio = new AudioContext();
            }

            if(contexto_audio.state == "suspended"){
                await contexto_audio.resume();
            }

            let oscilador = contexto_audio.createOscillator();
            let volume = contexto_audio.createGain();

            oscilador.connect(volume);
            volume.connect(contexto_audio.destination);

            oscilador.type = "sine";
            oscilador.frequency.value = frequencia;

            volume.gain.setValueAtTime(
                0.1,
                contexto_audio.currentTime
            );

            volume.gain.exponentialRampToValueAtTime(
                0.001,
                contexto_audio.currentTime + 0.2
            );

            oscilador.start();
            oscilador.stop(contexto_audio.currentTime + 0.2);

        }
        catch(erro){
            console.error(erro);
        }
    }
}

function emitir_vibracao(){

    if(vibracao.checked && navigator.vibrate){

        navigator.vibrate(150);

    }
}

function enviar_notificacao(texto){

    if(notificacoes.checked && "Notification" in window){

        if(Notification.permission == "granted"){

            try{

                new Notification("Lista de Tarefas", {
                    body: texto
                });

            }
            catch(erro){
                console.error(erro);
            }
        }
    }
}

notificacoes.addEventListener("change", async function(){

    if(notificacoes.checked){

        if("Notification" in window){

            try{

                let permissao = await Notification.requestPermission();

                if(permissao == "granted"){

                    mostrar_mensagem("Notificações ativadas!");

                }
                else{

                    notificacoes.checked = false;

                    mostrar_mensagem("Permissão de notificação negada.");

                }

            }
            catch(erro){

                notificacoes.checked = false;

                mostrar_mensagem("Notificações indisponíveis.");

            }

        }
        else{

            notificacoes.checked = false;

            mostrar_mensagem("Notificações não suportadas.");

        }

    }

});

async function copiar_tarefa(texto){

    try{

        await navigator.clipboard.writeText(texto);

        mostrar_mensagem("Tarefa copiada com sucesso!");

        emitir_som(650);
        emitir_vibracao();

    }
    catch(erro){

        mostrar_mensagem("Não foi possível copiar a tarefa.");

    }
}

function formatar_tarefa(tarefa){

    let texto = tarefa.titulo;

    if(tarefa.descricao != ""){
        texto += "\n" + tarefa.descricao;
    }

    if(tarefa.concluida){
        texto += "\nStatus: Concluída";
    }
    else{
        texto += "\nStatus: Pendente";
    }

    return texto;
}

async function compartilhar(texto){

    if(navigator.share){

        try{

            await navigator.share({
                title: "Lista de Tarefas",
                text: texto
            });

            mostrar_mensagem("Compartilhamento realizado!");

        }
        catch(erro){

            if(erro.name != "AbortError"){
                mostrar_mensagem("Erro ao compartilhar.");
            }

        }

    }
    else{

        try{

            await navigator.clipboard.writeText(texto);

            mostrar_mensagem("Conteúdo copiado para compartilhar!");

        }
        catch(erro){

            mostrar_mensagem("Compartilhamento não suportado.");

        }

    }
}

function criar_tarefa(item){

    let tarefa = document.createElement("div");
    tarefa.classList.add("tarefa");

    let checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.concluida;

    checkbox.setAttribute("aria-label", "Concluir " + item.titulo);

    let nome = document.createElement("h3");
    nome.textContent = item.titulo;

    let texto = document.createElement("p");
    texto.textContent = item.descricao;

    let agora = new Date(item.data_criacao);

    let data = agora.toLocaleDateString("pt-BR");

    let hora = agora.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit"
    });

    let data_tarefa = document.createElement("p");

    data_tarefa.classList.add("data_tarefa");

    data_tarefa.textContent = `Adicionada em ${data} às ${hora}`;

    let botoes = document.createElement("div");
    botoes.classList.add("botoes_tarefa");

    let editar = document.createElement("button");
    editar.textContent = "Editar";

    let excluir = document.createElement("button");
    excluir.textContent = "Excluir";
    excluir.classList.add("excluir");

    let copiar = document.createElement("button");
    copiar.textContent = "Copiar";

    let compartilhar_tarefa = document.createElement("button");
    compartilhar_tarefa.textContent = "Compartilhar";

    botoes.appendChild(editar);
    botoes.appendChild(excluir);
    botoes.appendChild(copiar);
    botoes.appendChild(compartilhar_tarefa);

    tarefa.appendChild(checkbox);
    tarefa.appendChild(nome);
    tarefa.appendChild(texto);
    tarefa.appendChild(data_tarefa);
    tarefa.appendChild(botoes);

    if(item.concluida){
        tarefa.classList.add("concluida");
    }

    checkbox.addEventListener("change", function(){

        item.concluida = checkbox.checked;

        if(checkbox.checked){

            tarefa.classList.add("concluida");

            mostrar_mensagem("Tarefa concluída!");

            emitir_som(1000);
            emitir_vibracao();

            enviar_notificacao("Tarefa concluída: " + item.titulo);

        }
        else{

            tarefa.classList.remove("concluida");

            mostrar_mensagem("Tarefa marcada como pendente.");

        }

        salvar_tarefas();
        atualizar_progresso();

        if(filtro_atual != "todas"){
            mostrar_tarefas();
        }

    });

    tarefa.addEventListener("click", function(e){

        if(e.target !== checkbox && !e.target.closest("button")){

            checkbox.click();

        }

    });

    editar.addEventListener("click", function(){

        tarefa_editando = item;

        titulo_janela.textContent = "Editar tarefa";

        titulo_tarefa.value = item.titulo;
        descricao_tarefa.value = item.descricao;

        adicionar.textContent = "Salvar alterações";

        janela_adicionar.showModal();

    });

    excluir.addEventListener("click", function(){

        let confirmacao = confirm("Deseja excluir esta tarefa?");

        if(confirmacao){

            let posicao = tarefas.indexOf(item);

            if(posicao != -1){
                tarefas.splice(posicao, 1);
            }

            salvar_tarefas();
            mostrar_tarefas();

            mostrar_mensagem("Tarefa excluída!");

            emitir_som(400);
            emitir_vibracao();

        }

    });

    copiar.addEventListener("click", function(){

        copiar_tarefa(formatar_tarefa(item));

    });

    compartilhar_tarefa.addEventListener("click", function(){

        compartilhar(formatar_tarefa(item));

    });

    lista_tarefas.appendChild(tarefa);
}

function mostrar_tarefas(){

    lista_tarefas.innerHTML = "";

    for(let i = 0; i < tarefas.length; i++){

        if(filtro_atual == "todas"){

            criar_tarefa(tarefas[i]);

        }
        else if(filtro_atual == "pendentes" && !tarefas[i].concluida){

            criar_tarefa(tarefas[i]);

        }
        else if(filtro_atual == "finalizadas" && tarefas[i].concluida){

            criar_tarefa(tarefas[i]);

        }

    }

    atualizar_progresso();
}

abrir_adicionar.addEventListener("click", function(){

    tarefa_editando = null;

    titulo_janela.textContent = "Nova tarefa";

    titulo_tarefa.value = "";
    descricao_tarefa.value = "";

    adicionar.textContent = "Adicionar tarefa";

    janela_adicionar.showModal();

});

fechar_adicionar.addEventListener("click", function(){

    janela_adicionar.close();

});

janela_adicionar.addEventListener("close", function(){

    tarefa_editando = null;

    form_tarefa.reset();

    janela_adicionar.querySelector(".mensagem_dialogo").textContent = "";

});

form_tarefa.addEventListener("submit", function(e){

    e.preventDefault();

    if(titulo_tarefa.value.trim() == ""){

        mostrar_mensagem("Digite o título da tarefa.");

        titulo_tarefa.focus();

    }
    else{

        let titulo = titulo_tarefa.value.trim();
        let descricao = descricao_tarefa.value.trim();

        if(tarefa_editando != null){

            tarefa_editando.titulo = titulo;
            tarefa_editando.descricao = descricao;

            tarefa_editando = null;

            janela_adicionar.close();

            mostrar_mensagem("Tarefa editada com sucesso!");

            emitir_som(700);

        }
        else{

            let tarefa = {
                titulo: titulo,
                descricao: descricao,
                concluida: false,
                data_criacao: new Date().toISOString()
            };

            tarefas.push(tarefa);

            filtro_atual = "todas";

            atualizar_filtros();

            janela_adicionar.close();

            mostrar_mensagem("Tarefa adicionada com sucesso!");

            emitir_som(800);
            emitir_vibracao();

            enviar_notificacao("Tarefa adicionada: " + titulo);

        }

        salvar_tarefas();
        mostrar_tarefas();

        titulo_tarefa.value = "";
        descricao_tarefa.value = "";

    }

});

function atualizar_filtros(){

    todas.classList.remove("ativo");
    pendentes.classList.remove("ativo");
    finalizadas.classList.remove("ativo");

    if(filtro_atual == "todas"){

        todas.classList.add("ativo");

    }
    else if(filtro_atual == "pendentes"){

        pendentes.classList.add("ativo");

    }
    else{

        finalizadas.classList.add("ativo");

    }
}

todas.addEventListener("click", function(){

    filtro_atual = "todas";

    atualizar_filtros();
    mostrar_tarefas();

});

pendentes.addEventListener("click", function(){

    filtro_atual = "pendentes";

    atualizar_filtros();
    mostrar_tarefas();

});

finalizadas.addEventListener("click", function(){

    filtro_atual = "finalizadas";

    atualizar_filtros();
    mostrar_tarefas();

});

abrir_configuracoes.addEventListener("click", function(){

    janela_configuracoes.showModal();

});

fechar_configuracoes.addEventListener("click", function(){

    janela_configuracoes.close();

});

abrir_compartilhamento.addEventListener("click", function(){

    janela_compartilhamento.showModal();

});

fechar_compartilhamento.addEventListener("click", function(){

    janela_compartilhamento.close();

});

compartilhar_lista.addEventListener("click", function(){

    if(tarefas.length == 0){

        mostrar_mensagem("Não existem tarefas para compartilhar.");

    }
    else{

        let texto = "Minha lista de tarefas\n\n";

        for(let i = 0; i < tarefas.length; i++){

            texto += (i + 1) + ". " + formatar_tarefa(tarefas[i]);

            texto += "\n\n";

        }

        compartilhar(texto);

    }

});

exportar_arquivo.addEventListener("click", function(){

    if(tarefas.length == 0){

        mostrar_mensagem("Não existem tarefas para exportar.");

    }
    else{

        let conteudo = JSON.stringify(tarefas, null, 4);

        let arquivo = new Blob([conteudo], {
            type: "application/json"
        });

        let url = URL.createObjectURL(arquivo);

        let link = document.createElement("a");

        link.href = url;
        link.download = "minhas_tarefas.json";

        document.body.appendChild(link);

        link.click();
        link.remove();

        setTimeout(function(){

            URL.revokeObjectURL(url);

        }, 1000);

        mostrar_mensagem("Tarefas exportadas com sucesso!");

    }

});

importar_arquivo.addEventListener("change", function(){

    let arquivo = importar_arquivo.files[0];

    if(!arquivo){
        return;
    }

    let leitor = new FileReader();

    leitor.onload = function(){

        try{

            let novas_tarefas = JSON.parse(leitor.result);

            if(!Array.isArray(novas_tarefas)){
                throw new Error("Arquivo inválido.");
            }

            let tarefas_validas = [];

            for(let i = 0; i < novas_tarefas.length; i++){

                let tarefa = novas_tarefas[i];

                if(
                    !tarefa ||
                    typeof tarefa.titulo != "string" ||
                    tarefa.titulo.trim() == "" ||
                    typeof tarefa.descricao != "string" ||
                    typeof tarefa.concluida != "boolean" ||
                    typeof tarefa.data_criacao != "string" ||
                    isNaN(Date.parse(tarefa.data_criacao))
                ){

                    throw new Error("Tarefa inválida.");

                }

                tarefas_validas.push({

                    titulo: tarefa.titulo.trim(),
                    descricao: tarefa.descricao,
                    concluida: tarefa.concluida,
                    data_criacao: tarefa.data_criacao

                });

            }

            for(let i = 0; i < tarefas_validas.length; i++){

                tarefas.push(tarefas_validas[i]);

            }

            filtro_atual = "todas";

            salvar_tarefas();
            atualizar_filtros();
            mostrar_tarefas();

            mostrar_mensagem("Tarefas importadas com sucesso!");

            emitir_som(900);
            emitir_vibracao();

        }
        catch(erro){

            mostrar_mensagem("Arquivo JSON inválido.");

        }

        importar_arquivo.value = "";

    };

    leitor.onerror = function(){

        mostrar_mensagem("Erro ao ler o arquivo.");

        importar_arquivo.value = "";

    };

    leitor.readAsText(arquivo);

});

atualizar_filtros();
mostrar_tarefas();

