var FI = FI || {};
FI.Validacoes = (function () {

    function somenteDigitos(valor) {
        return (valor || '').toString().replace(/\D/g, '');
    }

    function setErro($input, mensagem) {
        if (!$input || !$input.length) return;

        $input.addClass('is-invalid');

        var $feedback = $input.closest('.form-group').find('.invalid-feedback').first();

        if ($feedback.length) {
            $feedback.text(mensagem || '');
            $feedback.addClass('text-danger');
            $feedback.show();                  
        }
    }

    function limparErro($input) {
        if (!$input || !$input.length) return;

        $input.removeClass('is-invalid');

        var $feedback = $input.closest('.form-group').find('.invalid-feedback').first();
        if ($feedback.length) {
            $feedback.text('');
            $feedback.hide();
        }
    }

    function cpfValido(cpf) {
        cpf = somenteDigitos(cpf);

        if (!cpf || cpf.length !== 11) return false;
        if (/^(\d)\1{10}$/.test(cpf)) return false;

        var soma = 0, resto;

        for (var i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i), 10) * (11 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;
        if (resto !== parseInt(cpf.substring(9, 10), 10)) return false;

        soma = 0;
        for (i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i), 10) * (12 - i);
        resto = (soma * 10) % 11;
        if (resto === 10 || resto === 11) resto = 0;

        return resto === parseInt(cpf.substring(10, 11), 10);
    }

    function validarCampoCPF($form, modo) {

        var $cpf = $form.find('#CPF');
        if (!$cpf.length) return true;

        var valor = ($cpf.val() || '').trim();

        if (modo === 'blur' && valor === '') {
            limparErro($cpf);
            return true;
        }

        if (valor === '') {
            setErro($cpf, 'O CPF é obrigatório.');
            return false;
        }

        if (!cpfValido(valor)) {
            setErro($cpf, 'CPF inválido.');
            return false;
        }

        limparErro($cpf);
        return true;
    }

    function cepValido(cep) {
        cep = somenteDigitos(cep);
        return cep.length === 8;
    }

    function validarCampoCEP($form, modo) {
        var $cep = $form.find('#CEP');
        if (!$cep.length) return true;

        var valor = ($cep.val() || '').trim();

        if (modo === 'blur' && valor === '') {
            limparErro($cep);
            return true;
        }

        if (valor === '') {
            setErro($cep, 'O CEP é obrigatório.');
            return false;
        }

        if (!cepValido(valor)) {
            setErro($cep, 'CEP inválido.');
            return false;
        }

        limparErro($cep);
        return true;
    }

    function telefoneValido(telefone) {
        telefone = somenteDigitos(telefone);

        if (telefone.length === 10 || telefone.length === 11) {
            if (/^(\d)\1+$/.test(telefone)) return false;
            return true;
        }
        return false;
    }

    function validarCampoTelefone($form, modo) {
        var $telefone = $form.find('#Telefone');
        if (!$telefone.length) return true;

        var valor = ($telefone.val() || '').trim();

        if (modo === 'blur' && valor === '') {
            limparErro($telefone);
            return true;
        }

        if (valor === '') {
            setErro($telefone, 'O telefone é obrigatório.');
            return false;
        }

        if (!telefoneValido(valor)) {
            setErro($telefone, 'Telefone inválido.');
            return false;
        }

        limparErro($telefone);
        return true;
    }


    function validarFormulario($form) {
        var ok = true;
        ok = validarCampoCPF($form, 'submit') && ok;
        ok = validarCampoCEP($form, 'submit') && ok;
        ok = validarCampoTelefone($form, 'submit') && ok;

        return ok;
    }

    function bindEventos($form) {
        $form.on('blur', '#CPF', function () {
            validarCampoCPF($form, 'blur');
        });

        $form.on('blur', '#CEP', function () {
            validarCampoCEP($form, 'blur');
        });

        $form.on('blur', '#Telefone', function () {
            validarCampoTelefone($form, 'blur');
        });

        $form.on('input', '#CEP, #Telefone, #CPF', function () {
            limparErro($(this));
        });
    }

    function aplicar() {
        var $form = $('#formCadastro');
        if (!$form.length) return;

        bindEventos($form);
    }

    return {
        aplicar: aplicar,
        validarFormulario: validarFormulario,
        cpfValido: cpfValido,
        cepValido: cepValido,
        telefoneValido: telefoneValido,
        somenteDigitos: somenteDigitos
    };
})();

$(function () {
    FI.Validacoes.aplicar();
});
