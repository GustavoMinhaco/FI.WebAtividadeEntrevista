using System.Collections.Generic;
using FI.AtividadeEntrevista.DAL.Beneficiarios;
using FI.AtividadeEntrevista.DML;

namespace FI.AtividadeEntrevista.BLL
{
    public class BoBeneficiario
    {
        public long Incluir(Beneficiario ben) => new DaoBeneficiario().Incluir(ben);
        public void Alterar(Beneficiario ben) => new DaoBeneficiario().Alterar(ben);
        public void Excluir(long id) => new DaoBeneficiario().Excluir(id);
        public List<Beneficiario> ListarPorCliente(long idCliente) => new DaoBeneficiario().ListarPorCliente(idCliente);
    }
}