var FI = FI || {};
FI.Mascaras = (function () {

    function somenteDigitos(valor) {
        return (valor || '').toString().replace(/\D/g, '');
    }

    function formatarCpf(valor) {
        var cpf = somenteDigitos(valor).substring(0, 11);
        if (cpf.length !== 11) return valor;

        return cpf.substring(0, 3) + '.' +
            cpf.substring(3, 6) + '.' +
            cpf.substring(6, 9) + '-' +
            cpf.substring(9, 11);
    }

    function formatarCep(valor) {
        var cep = somenteDigitos(valor).substring(0, 8);
        if (cep.length !== 8) return valor;

        return cep.substring(0, 5) + '-' + cep.substring(5, 8);
    }

    function formatarTelefone(valor) {
        var tel = somenteDigitos(valor).substring(0, 11);
        if (tel.length < 10) return valor;

        if (tel.length === 10) {
            return '(' + tel.substring(0, 2) + ') ' + tel.substring(2, 6) + '-' + tel.substring(6, 10);
        }
        return '(' + tel.substring(0, 2) + ') ' + tel.substring(2, 7) + '-' + tel.substring(7, 11);
    }

    function formatarCampos($contexto) {
        $contexto = ($contexto && $contexto.length) ? $contexto : $(document);

        var $cpf = $contexto.find('#CPF');
        if ($cpf.length) $cpf.val(formatarCpf(($cpf.val() || '').trim()));

        var $cep = $contexto.find('#CEP');
        if ($cep.length) $cep.val(formatarCep(($cep.val() || '').trim()));

        var $tel = $contexto.find('#Telefone');
        if ($tel.length) $tel.val(formatarTelefone(($tel.val() || '').trim()));

        // beneficiários
        var $benCpf = $contexto.find('#BenCPF');
        if ($benCpf.length) $benCpf.val(formatarCpf(($benCpf.val() || '').trim()));
    }

    function bind() {
        $(document).on('blur', '#CPF', function () {
            var $cpf = $(this);
            $cpf.val(formatarCpf(($cpf.val() || '').trim()));
        });

        $(document).on('blur', '#Telefone', function () {
            var $tel = $(this);
            $tel.val(formatarTelefone(($tel.val() || '').trim()));
        });

        $(document).on('blur', '#CEP', function () {
            var $cep = $(this);
            $cep.val(formatarCep(($cep.val() || '').trim()));
        });

        // beneficiários
        $(document).on('blur', '#BenCPF', function () {
            var $cpf = $(this);
            $cpf.val(formatarCpf(($cpf.val() || '').trim()));
        });
    }

    function aplicar() {
        bind();
    }

    return {
        aplicar: aplicar,
        formatarCampos: formatarCampos,
        formatarCpf: formatarCpf,
        formatarCep: formatarCep,
        formatarTelefone: formatarTelefone,
        somenteDigitos: somenteDigitos
    };

})();

$(function () {
    FI.Mascaras.aplicar();
});
