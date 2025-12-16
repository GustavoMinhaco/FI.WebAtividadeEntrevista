using System.Collections.Generic;
using System.Data.SqlClient;
using System.Data;
using System.Linq;
using System.Text.RegularExpressions;
using FI.AtividadeEntrevista.DML;


namespace FI.AtividadeEntrevista.DAL.Beneficiarios
{
    internal class DaoBeneficiario : AcessoDados
    {
        internal long Incluir(Beneficiario ben)
        {
            var cpf = Regex.Replace(ben.CPF ?? "", @"\D", "");

            var parametros = new List<SqlParameter>
            {
                new SqlParameter("@IDCLIENTE", ben.IdCliente),
                new SqlParameter("@CPF", cpf),
                new SqlParameter("@NOME", ben.Nome)
            };

            var ds = base.Consultar("FI_SP_IncBeneficiario", parametros);

            long ret = 0;
            if (ds.Tables[0].Rows.Count > 0)
                long.TryParse(ds.Tables[0].Rows[0][0].ToString(), out ret);

            return ret;
        }

        internal void Alterar(Beneficiario ben)
        {
            var cpf = Regex.Replace(ben.CPF ?? "", @"\D", "");

            var parametros = new List<SqlParameter>
            {
                new SqlParameter("@ID", ben.Id),
                new SqlParameter("@CPF", cpf),
                new SqlParameter("@NOME", ben.Nome)
            };

            base.Executar("FI_SP_AltBeneficiario", parametros);
        }

        internal void Excluir(long id)
        {
            var parametros = new List<SqlParameter> { new SqlParameter("@ID", id) };
            base.Executar("FI_SP_DelBeneficiario", parametros);
        }

        internal List<Beneficiario> ListarPorCliente(long idCliente)
        {
            var parametros = new List<SqlParameter> { new SqlParameter("@IDCLIENTE", idCliente) };
            var ds = base.Consultar("FI_SP_ListBeneficiarios", parametros);

            if (ds == null || ds.Tables.Count == 0) return new List<Beneficiario>();
            var t = ds.Tables[0];

            return (from DataRow row in t.Rows
                    select new Beneficiario
                    {
                        Id = row.Field<long>("ID"),
                        IdCliente = row.Field<long>("IDCLIENTE"),
                        CPF = row.Field<string>("CPF"),
                        Nome = row.Field<string>("NOME")
                    }).ToList();
        }
    }
}