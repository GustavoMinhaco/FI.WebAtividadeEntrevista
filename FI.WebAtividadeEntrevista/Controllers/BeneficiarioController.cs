using FI.AtividadeEntrevista.BLL;
using FI.AtividadeEntrevista.DML;
using FI.WebAtividadeEntrevista.Models;
using System;
using System.Collections.Generic;
using System.Text.RegularExpressions;
using System.Web.Mvc;

namespace WebAtividadeEntrevista.Controllers
{
    public class BeneficiarioController : Controller
    {
        [HttpPost]
        public JsonResult Listar(long idCliente)
        {
            try
            {
                var bo = new BoBeneficiario();
                var lista = bo.ListarPorCliente(idCliente);
                return Json(new { Result = "OK", Records = lista, TotalRecordCount = lista.Count });
            }
            catch (Exception ex)
            {
                return Json(new { Result = "ERROR", Message = ex.Message });
            }
        }

        [HttpPost]
        public JsonResult Incluir(BeneficiarioModel model)
        {
            try
            {
                if (model.IdCliente <= 0)
                    return Json(new { Result = "ERROR", Message = "Cliente ainda não salvo." });

                var cpf = Regex.Replace(model.CPF ?? "", @"\D", "");
                if (cpf.Length != 11)
                    return Json(new { Result = "ERROR", Message = "CPF inválido." });

                if (string.IsNullOrWhiteSpace(model.Nome))
                    return Json(new { Result = "ERROR", Message = "Nome é obrigatório." });

                var bo = new BoBeneficiario();
                var id = bo.Incluir(new Beneficiario
                {
                    IdCliente = model.IdCliente,
                    CPF = cpf,
                    Nome = model.Nome
                });

                return Json(new
                {
                    Result = "OK",
                    Record = new
                    {
                        Id = id,
                        model.IdCliente,
                        CPF = cpf,
                        model.Nome
                    }
                });
            }
            catch (Exception ex)
            {
                return Json(new { Result = "ERROR", Message = ex.Message });
            }
        }

        [HttpPost]
        public JsonResult Alterar(BeneficiarioModel model)
        {
            try
            {
                if (model.Id <= 0)
                    return Json(new { Result = "ERROR", Message = "Beneficiário inválido." });

                var cpf = Regex.Replace(model.CPF ?? "", @"\D", "");
                if (cpf.Length != 11)
                    return Json(new { Result = "ERROR", Message = "CPF inválido." });

                if (string.IsNullOrWhiteSpace(model.Nome))
                    return Json(new { Result = "ERROR", Message = "Nome é obrigatório." });

                var bo = new BoBeneficiario();
                bo.Alterar(new Beneficiario
                {
                    Id = model.Id,
                    IdCliente = model.IdCliente,
                    CPF = cpf,
                    Nome = model.Nome
                });

                return Json(new
                {
                    Result = "OK",
                    Record = new
                    {
                        model.Id,
                        model.IdCliente,
                        CPF = cpf,
                        model.Nome
                    }
                });
            }
            catch (Exception ex)
            {
                return Json(new { Result = "ERROR", Message = ex.Message });
            }
        }

        [HttpPost]
        public JsonResult Excluir(long id)
        {
            try
            {
                new BoBeneficiario().Excluir(id);
                return Json(new { Result = "OK" });
            }
            catch (Exception ex)
            {
                return Json(new { Result = "ERROR", Message = ex.Message });
            }
        }

        [HttpPost]
        public JsonResult IncluirLote(long idCliente, List<BeneficiarioModel> beneficiarios)
        {
            try
            {
                if (idCliente <= 0)
                    return Json(new { ok = false, message = "Cliente inválido." });

                var bo = new BoBeneficiario();
                beneficiarios = beneficiarios ?? new List<BeneficiarioModel>();

                foreach (var b in beneficiarios)
                {
                    var cpf = Regex.Replace(b.CPF ?? "", @"\D", "");
                    if (cpf.Length != 11)
                        return Json(new { ok = false, message = "CPF inválido em beneficiários." });

                    if (string.IsNullOrWhiteSpace(b.Nome))
                        return Json(new { ok = false, message = "Nome inválido em beneficiários." });

                    bo.Incluir(new Beneficiario
                    {
                        IdCliente = idCliente,
                        CPF = cpf,
                        Nome = b.Nome
                    });
                }

                return Json(new { ok = true });
            }
            catch (Exception ex)
            {
                return Json(new { ok = false, message = ex.Message });
            }
        }
    }
}
