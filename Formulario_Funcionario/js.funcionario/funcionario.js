
// ---------- CLASSE Funcionario----------
class Funcionario {
  constructor(nome, idade, cargo, salario) {
    this._nome = nome;
    this._idade = Number(idade);
    this._cargo = cargo;
    this._salario = Number(salario);
  }

  // Getters e Setters 
  get nome() { return this._nome; }
  set nome(v) { this._nome = v; }

  get idade() { return this._idade; }
  set idade(v) { this._idade = Number(v); }

  get cargo() { return this._cargo; }
  set cargo(v) { this._cargo = v; }

  get salario() { return this._salario; }
  set salario(v) { this._salario = Number(v); }

  // Método de apresentação 
  toString() {
    return `Nome: ${this.nome} | Idade: ${this.idade} | Cargo: ${this.cargo} | Salário: R$ ${this.salario.toFixed(2)}`;
  }
}

// ---------- CONTROLLER  ----------
class FuncionarioController {
  constructor() {
    this.funcionarios = [];
    this.editIndex = null; 

    this.carregarDoStorage();

    if (document.getElementById('btnCadastrar')) {

      this.atualizarTabela();

      const n = document.getElementById('idnome');
      if (n) n.focus();
    }

    if (document.getElementById('btnSalarioMaior')) {
      this.bindRelatorioBotoes();
      this.renderRelatorios(); 
    }
  }

  // CADASTRAR 
  cadastrar(e) {
    if (e && e.preventDefault) e.preventDefault();


    const nomeInput = document.getElementById("idnome");
    const idadeInput = document.getElementById("ididade");
    const cargoInput = document.getElementById("idcargo");
    const salarioInput = document.getElementById("idsalario");

    if (!nomeInput || !idadeInput || !cargoInput || !salarioInput) return;

    const nome = (nomeInput.value || "").trim();
    const idade = (idadeInput.value || "").trim();
    const cargo = (cargoInput.value || "").trim();
    const salario = (salarioInput.value || "").trim();


    if (!nome) return alert("Informe o Nome.");
    if (!idade) return alert("Informe a Idade.");
    if (!cargo) return alert("Informe o Cargo.");
    if (!salario) return alert("Informe o Salário.");

    const novo = new Funcionario(nome, idade, cargo, salario);

    if (this.editIndex === null) {
 
      this.funcionarios.push(novo);
      alert("Funcionário cadastrado!");
    } else {
    
      this.funcionarios[this.editIndex].nome = novo.nome;
      this.funcionarios[this.editIndex].idade = novo.idade;
      this.funcionarios[this.editIndex].cargo = novo.cargo;
      this.funcionarios[this.editIndex].salario = novo.salario;

      this.editIndex = null;
      const btn = document.getElementById('btnCadastrar');
      if (btn) btn.textContent = "Cadastrar";
      alert("Funcionário atualizado!");
    }

    this.salvarNoStorage();
    this.atualizarTabela();
    this.limparFormulario();
  }

  // ATUALIZA TABELA 
  atualizarTabela() {
    const tbody = document.getElementById("tabelaFuncionario");
    if (!tbody) return;

    tbody.innerHTML = "";

  
    this.funcionarios.forEach((f, index) => {
      const row = tbody.insertRow();

      row.insertCell(0).innerText = index + 1;     
      row.insertCell(1).innerText = f.nome;
      row.insertCell(2).innerText = f.idade;
      row.insertCell(3).innerText = f.cargo;
      row.insertCell(4).innerText = `R$ ${f.salario.toFixed(2)}`;

      // Ações
      const actionCell = row.insertCell(5);


      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.className = "btn btn-sm btn-warning me-2";
      btnEditar.textContent = "Editar";
      btnEditar.addEventListener("click", () => this.editar(index));


      const btnExcluir = document.createElement("button");
      btnExcluir.type = "button";
      btnExcluir.className = "btn btn-sm btn-danger";
      btnExcluir.textContent = "Excluir";
      btnExcluir.addEventListener("click", () => this.excluir(index));

      actionCell.appendChild(btnEditar);
      actionCell.appendChild(btnExcluir);
    });
  }

  // EDITAR 
editar(index) {
    const f = this.funcionarios[index];
    if (!f) return;

    const nomeInput = document.getElementById("idnome");
    const idadeInput = document.getElementById("ididade");
    const cargoInput = document.getElementById("idcargo");
    const salarioInput = document.getElementById("idsalario");

    if (nomeInput) nomeInput.value = f.nome;
    if (idadeInput) idadeInput.value = f.idade;
    if (cargoInput) cargoInput.value = f.cargo;
    if (salarioInput) salarioInput.value = f.salario;

    this.editIndex = index;
    const btn = document.getElementById('btnCadastrar');
    if (btn) btn.textContent = "Salvar";
}

  // EXCLUIR
  excluir(index) {
    if (!confirm("Deseja realmente excluir este funcionário?")) return;
    this.funcionarios.splice(index, 1);
    this.salvarNoStorage();
    this.atualizarTabela();
    alert("Funcionário excluído!");
  }

  // LIMPAR FORMULÁRIO
  limparFormulario() {
    const nomeInput = document.getElementById("idnome");
    const idadeInput = document.getElementById("ididade");
    const cargoInput = document.getElementById("idcargo");
    const salarioInput = document.getElementById("idsalario");

    if (nomeInput) nomeInput.value = "";
    if (idadeInput) idadeInput.value = "";
    if (cargoInput) cargoInput.value = "";
    if (salarioInput) salarioInput.value = "";

    const btn = document.getElementById('btnCadastrar');
    if (btn) btn.textContent = "Cadastrar";
  }

  // STORAGE 
  salvarNoStorage() {
    localStorage.setItem("funcionarios_devtech", JSON.stringify(this.funcionarios));
  }

  carregarDoStorage() {
    try {
      const raw = localStorage.getItem("funcionarios_devtech");
      if (raw) {
        const arr = JSON.parse(raw);

        this.funcionarios = arr.map(f => new Funcionario(f._nome ?? f.nome, f._idade ?? f.idade, f._cargo ?? f.cargo, f._salario ?? f.salario));
      }
    } catch (e) {
      this.funcionarios = [];
    }
  }

  // --------- RELATÓRIOS  ----------
  bindRelatorioBotoes() {
    const ids = [
      "btnSalarioMaior",
      "btnMediaSalarial",
      "btnCargosUnicos",
      "btnNomesMaiusculo"
    ];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", () => this.renderRelatorios(id));
    });
  }

  renderRelatorios(acao = null) {
  
    this.carregarDoStorage();

    const lista = this.funcionarios;

    // Salário > 5000 (filter)
    const ricos = lista.filter(f => f.salario > 5000);

    // Média salarial 
    const media = lista.length
      ? (lista.map(f => f.salario).reduce((acc, n) => acc + n, 0) / lista.length)
      : 0;

    // Cargos únicos 
    const cargosUnicos = Array.from(new Set(lista.map(f => f.cargo)));

    // Nomes em maiúsculo 
    const nomesCaps = lista.map(f => f.nome.toUpperCase());

    // Atualiza UI (relatorio.html)
    const elSalarioMaior = document.getElementById("relSalarioMaior");
    const elMediaSalarial = document.getElementById("relMediaSalarial");
    const elCargosUnicos = document.getElementById("relCargosUnicos");
    const elNomesMaiusculo = document.getElementById("relNomesMaiusculo");

    if (elSalarioMaior) {
      elSalarioMaior.innerHTML =
        ricos.length === 0
          ? "<em>Nenhum funcionário com salário &gt; R$ 5000.</em>"
          : ricos.map(f => `<li>${f.nome} — ${f.cargo} — R$ ${f.salario.toFixed(2)}</li>`).join("");
    }

    if (elMediaSalarial) {
      elMediaSalarial.textContent = lista.length ? `R$ ${media.toFixed(2)}` : "-";
    }

    if (elCargosUnicos) {
      elCargosUnicos.innerHTML =
        cargosUnicos.length === 0
          ? "<em>Nenhum cargo cadastrado.</em>"
          : cargosUnicos.map(c => `<li>${c}</li>`).join("");
    }

    if (elNomesMaiusculo) {
      elNomesMaiusculo.innerHTML =
        nomesCaps.length === 0
          ? "<em>Nenhum funcionário cadastrado.</em>"
          : nomesCaps.map(n => `<li>${n}</li>`).join("");
    }
  }
}


window.controller = new FuncionarioController();


function exibirElementos(e) {
  window.controller.cadastrar(e);
}
