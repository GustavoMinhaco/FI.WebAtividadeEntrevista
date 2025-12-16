var FI = FI || {};
FI.Beneficiarios = (function () {

    var pendentes = [];
    var tempId = -1;
    var edicaoId = null;

    function somenteDigitos(v) {
        return (v || '').toString().replace(/\D/g, '');
    }

    function formatarCpf(valor) {
        var cpf = somenteDigitos(valor).substring(0, 11);
        if (cpf.length !== 11) return (valor || '');
        return cpf.substring(0, 3) + '.' +
            cpf.substring(3, 6) + '.' +
            cpf.substring(6, 9) + '-' +
            cpf.substring(9, 11);
    }

    function setErro($input, msg) {
        $input.addClass('is-invalid');
        var $fb = $input.closest('.form-group').find('.invalid-feedback').first();
        if ($fb.length) {
            $fb.text(msg || '').addClass('text-danger').show();
        }
    }

    function limparErro($input) {
        $input.removeClass('is-invalid');
        var $fb = $input.closest('.form-group').find('.invalid-feedback').first();
        if ($fb.length) {
            $fb.text('').hide();
        }
    }

    function validarCpfBeneficiario() {
        var $cpf = $('#BenCPF');
        var v = ($cpf.val() || '').trim();

        if (v === '') {
            setErro($cpf, 'O CPF é obrigatório.');
            return false;
        }

        if (!FI.Validacoes || typeof FI.Validacoes.cpfValido !== 'function' || !FI.Validacoes.cpfValido(v)) {
            setErro($cpf, 'CPF inválido.');
            return false;
        }

        limparErro($cpf);
        return true;
    }

    function validarNomeBeneficiario() {
        var $nome = $('#BenNome');
        var v = ($nome.val() || '').trim();

        if (v === '') {
            setErro($nome, 'O nome é obrigatório.');
            return false;
        }

        limparErro($nome);
        return true;
    }

    function clienteIdAtual() {
        var id = parseInt($('#ClienteId').val() || '0', 10);
        return isNaN(id) ? 0 : id;
    }

    function setModoEdicao(id) {
        edicaoId = id;
        $('#btnAddBeneficiario').text(edicaoId ? 'Salvar' : 'Incluir');
    }

    function limparCampos() {
        $('#BenCPF').val('');
        $('#BenNome').val('');
        limparErro($('#BenCPF'));
        limparErro($('#BenNome'));
        setModoEdicao(null);
    }

    function existeCpfDuplicadoLocal(cpfDigits, ignorarId) {
        cpfDigits = somenteDigitos(cpfDigits);
        return pendentes.some(function (x) {
            return x.Id !== ignorarId && somenteDigitos(x.CPF) === cpfDigits;
        });
    }

    function initGrid() {
        $('#gridBeneficiarios').jtable({
            paging: false,
            sorting: false,
            actions: {
                listAction: function () {
                    var idCliente = clienteIdAtual();

                    if (idCliente > 0) {
                        return $.Deferred(function ($dfd) {
                            $.ajax({
                                url: '/Beneficiario/Listar',
                                type: 'POST',
                                dataType: 'json',
                                data: { idCliente: idCliente },
                                success: function (data) { $dfd.resolve(data); },
                                error: function () { $dfd.reject(); }
                            });
                        });
                    }

                    return $.Deferred(function ($dfd) {
                        $dfd.resolve({ Result: 'OK', Records: pendentes, TotalRecordCount: pendentes.length });
                    });
                }
            },
            fields: {
                Id: { key: true, list: false },
                CPF: {
                    title: 'CPF',
                    width: '25%',
                    display: function (data) {
                        return '<span style="white-space:nowrap;display:inline-block;">' + formatarCpf(data.record.CPF) + '</span>';
                    }
                },
                Nome: { title: 'Nome', width: '53%' },
                Acoes: {
                    title: '',
                    width: '22%',
                    sorting: false,
                    display: function (data) {
                        var $wrap = $('<div class="btn-group btn-group-xs" role="group" style="white-space:nowrap;"></div>');

                        var $btnAlt = $('<button type="button" class="btn btn-primary btn-xs">Alterar</button>');
                        var $btnExc = $('<button type="button" class="btn btn-primary btn-xs">Excluir</button>');

                        $btnAlt.on('click', function () {
                            $('#BenCPF').val(formatarCpf(data.record.CPF));
                            $('#BenNome').val(data.record.Nome);
                            setModoEdicao(data.record.Id);

                            var el = $('#BenNome')[0];
                            if (el) el.focus();
                        });

                        $btnExc.on('click', function () {
                            excluir(data.record.Id);
                        });

                        $wrap.append($btnAlt).append($btnExc);
                        return $wrap;
                    }
                }
            }
        });
    }

    function adicionarOuAlterar() {
        var ok = true;
        ok = validarCpfBeneficiario() && ok;
        ok = validarNomeBeneficiario() && ok;
        if (!ok) return;

        var idCliente = clienteIdAtual();
        var cpfDigits = somenteDigitos($('#BenCPF').val());
        var nome = ($('#BenNome').val() || '').trim();

        if (idCliente <= 0) {

            if (edicaoId) {
                if (existeCpfDuplicadoLocal(cpfDigits, edicaoId)) {
                    alert('Já existe um beneficiário com esse CPF.');
                    return;
                }

                var idx = pendentes.findIndex(function (p) { return p.Id === edicaoId; });
                if (idx >= 0) {
                    pendentes[idx].CPF = cpfDigits;
                    pendentes[idx].Nome = nome;
                }

                limparCampos();
                $('#gridBeneficiarios').jtable('reload');
                return;
            }

            if (existeCpfDuplicadoLocal(cpfDigits, null)) {
                alert('Já existe um beneficiário com esse CPF.');
                return;
            }

            pendentes.push({ Id: tempId--, CPF: cpfDigits, Nome: nome });
            limparCampos();
            $('#gridBeneficiarios').jtable('reload');
            return;
        }

        if (edicaoId) {
            $.ajax({
                url: '/Beneficiario/Alterar',
                type: 'POST',
                dataType: 'json',
                data: { Id: edicaoId, IdCliente: idCliente, CPF: cpfDigits, Nome: nome },
                success: function (resp) {
                    if (resp && resp.Result === 'OK') {
                        limparCampos();
                        $('#gridBeneficiarios').jtable('reload');
                    } else {
                        alert(resp && resp.Message ? resp.Message : 'Erro ao alterar beneficiário.');
                    }
                },
                error: function () { alert('Erro ao alterar beneficiário.'); }
            });
            return;
        }

        $.ajax({
            url: '/Beneficiario/Incluir',
            type: 'POST',
            dataType: 'json',
            data: { IdCliente: idCliente, CPF: cpfDigits, Nome: nome },
            success: function (resp) {
                if (resp && resp.Result === 'OK') {
                    limparCampos();
                    $('#gridBeneficiarios').jtable('reload');
                } else {
                    alert(resp && resp.Message ? resp.Message : 'Erro ao incluir beneficiário.');
                }
            },
            error: function () { alert('Erro ao incluir beneficiário.'); }
        });
    }

    function excluir(id) {
        var idCliente = clienteIdAtual();

        if (edicaoId === id) setModoEdicao(null);

        if (idCliente <= 0 || id < 0) {
            pendentes = pendentes.filter(function (p) { return p.Id !== id; });
            $('#gridBeneficiarios').jtable('reload');
            return;
        }

        $.ajax({
            url: '/Beneficiario/Excluir',
            type: 'POST',
            dataType: 'json',
            data: { id: id },
            success: function (resp) {
                if (resp && resp.Result === 'OK') {
                    $('#gridBeneficiarios').jtable('reload');
                } else {
                    alert(resp && resp.Message ? resp.Message : 'Erro ao excluir beneficiário.');
                }
            },
            error: function () { alert('Erro ao excluir beneficiário.'); }
        });
    }

    function salvarPendentes(idCliente) {
        if (!idCliente || idCliente <= 0) return $.Deferred().resolve().promise();
        if (!pendentes.length) return $.Deferred().resolve().promise();

        var payload = pendentes.map(function (p) {
            return { CPF: somenteDigitos(p.CPF), Nome: p.Nome };
        });

        return $.ajax({
            url: '/Beneficiario/IncluirLote',
            type: 'POST',
            dataType: 'json',
            traditional: true,
            data: { idCliente: idCliente, beneficiarios: payload }
        }).then(function (resp) {
            if (resp && resp.ok) {
                pendentes = [];
                tempId = -1;
                return;
            }
            return $.Deferred().reject(resp && resp.message ? resp.message : 'Erro ao salvar beneficiários.');
        });
    }

    function aplicarMascaraCPFBeneficiario() {
        if ($.fn.mask && $('#BenCPF').length) {
            $('#BenCPF').mask('000.000.000-00', { clearIfNotMatch: true });
        }
    }

    function aplicar() {
        if (!$('#modalBeneficiarios').length) return;

        aplicarMascaraCPFBeneficiario();
        initGrid();

        $('#modalBeneficiarios').on('shown.bs.modal', function () {
            $('#gridBeneficiarios').jtable('load');
            setModoEdicao(null);
            limparErro($('#BenCPF'));
            limparErro($('#BenNome'));
        });

        $('#btnAddBeneficiario').on('click', function () {
            adicionarOuAlterar();
        });

        $(document).on('blur', '#BenCPF', function () { validarCpfBeneficiario(); });
        $(document).on('blur', '#BenNome', function () { validarNomeBeneficiario(); });

        $(document).on('input', '#BenCPF, #BenNome', function () { limparErro($(this)); });
    }

    return {
        aplicar: aplicar,
        salvarPendentes: salvarPendentes
    };

})();

$(function () {
    FI.Beneficiarios.aplicar();
});
