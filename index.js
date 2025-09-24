    let solde = 120000;
    let soldeVisible = true;
    let historique = [];
    let page = 1; // page actuelle
    const itemsParPage = 5;


    function formatMontant(valeur) {
      return valeur.toLocaleString('fr-FR') + "F";
    }

    function iconSolde() {
      soldeVisible = !soldeVisible;
      const soldeText = document.getElementById("soldeText");
      soldeText.innerHTML = soldeVisible ? formatMontant(solde) : "•••••••";
    }

       // Récupérer l'historique depuis le localStorage
   const historiqueStocke = localStorage.getItem("historiqueWave");
   if(historiqueStocke){
    historique = JSON.parse(historiqueStocke);
    afficherHistorique();
  }


  function afficherHistorique(tab = historique) { // si aucun paramètre, utilise tout l'historique
  const liste = document.getElementById("historiqueList");
  liste.innerHTML = "";

  const debut = 0;
  const fin = page * itemsParPage;
  const itemsAffiches = tab.slice(debut, fin);

  itemsAffiches.forEach(item => {
    const li = document.createElement("li");
    // ✅ ajout de "border-0" pour supprimer les lignes
    li.className = "list-group-item border-0 d-flex justify-content-between align-items-start";

    let couleurMontant = "text-dark font-bold";
    if(item.type === "Transfert") couleurMontant = " couleur";
    else if(item.type === "Dépôt") couleurMontant = "couleur";
    else if(item.type === "Retrait") couleurMontant = "couleur";

    const contenu = `<div>
      <div><strong>${item.type}</strong>${item.destinataire ? " à " + item.destinataire : ""}</div>
      <small class="text-muted">${item.date}</small>
    </div>`;

    const montantAffiche = `<span class="fw-bold ${couleurMontant}">
      ${item.type === "Transfert" ? "-" : item.type === "Retrait" ? "-" : "+"}${formatMontant(item.montant + (item.frais || 0))}
    </span>`;

    li.innerHTML = contenu + montantAffiche;
    liste.appendChild(li);
  });

  const btnVoirPlus = document.getElementById("voirPlusBtn");
  if(fin >= tab.length){
    btnVoirPlus.style.display = "none";
  } else {
    btnVoirPlus.style.display = "block";
  }
}

  


    // Calcul automatique des frais transfert
    const montantInput = document.getElementById("montant");
    const fraisInput = document.getElementById("frais");
    montantInput.addEventListener("input", () => {
      const montant = parseInt(montantInput.value) || 0;
      const frais = Math.ceil(montant * 0.02);
      fraisInput.value = frais;
    });

    // Form Transfert
    document.getElementById("formTransfert").addEventListener("submit", function(e) {
      e.preventDefault();
      const destinataire = document.getElementById("destinataire").value;
      const montant = parseInt(document.getElementById("montant").value);
      const fraisValue = document.getElementById("frais").value;
      const frais = fraisValue ? parseInt(fraisValue) : Math.ceil(montant * 0.02);
      const total = montant + frais;
      if(total > solde){
        alert("Solde insuffisant pour effectuer ce transfert.");
        return;
      }
      solde -= total;
      if(soldeVisible) document.getElementById("soldeText").innerText = formatMontant(solde);

      const totalFrais = historique.reduce((acc, item) => acc + (item.frais || 0), 0) + frais;

      const toastEl = document.getElementById('toastTransfert');
      const toastMessage = document.getElementById('toastMessage');
      toastMessage.innerText = `Transfert de ${formatMontant(montant)} à ${destinataire} effectué. Total des frais : ${formatMontant(totalFrais)}`;
      const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
      toast.show();

      const date = new Date().toLocaleString();
      historique.unshift({
        type: "Transfert",
        destinataire: destinataire,
        montant: montant,
        frais: frais,
        date: date
      });

      localStorage.setItem("historiqueWave", JSON.stringify(historique));
      afficherHistorique();

      const modal = bootstrap.Modal.getInstance(document.getElementById("transfertModal"));
      modal.hide();
      document.getElementById("formTransfert").reset();
    });

    // Form Dépôt
    document.getElementById("formDepot").addEventListener("submit", function(e){
      e.preventDefault();
      const montant = parseInt(document.getElementById("montantDepot").value);
      solde += montant;
      if(soldeVisible) document.getElementById("soldeText").innerText = formatMontant(solde);

      const date = new Date().toLocaleString();
      historique.unshift({
        type: "Dépôt",
        montant: montant,
        date: date
      });

      localStorage.setItem("historiqueWave", JSON.stringify(historique));
      afficherHistorique();

      const toastEl = document.getElementById('toastTransfert');
      const toastMessage = document.getElementById('toastMessage');
      toastMessage.innerText = `Dépôt de ${formatMontant(montant)} effectué avec succès.`;
      const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
      toast.show();

      const modal = bootstrap.Modal.getInstance(document.getElementById("depotModal"));
      modal.hide();
      document.getElementById("formDepot").reset();
    });

    // Form Retrait
    document.getElementById("formRetrait").addEventListener("submit", function(e){
      e.preventDefault();
      const montant = parseInt(document.getElementById("montantRetrait").value);
      if(montant > solde){
        alert("Solde insuffisant pour effectuer ce retrait.");
        return;
      }
      solde -= montant;
      if(soldeVisible) document.getElementById("soldeText").innerText = formatMontant(solde);

      const date = new Date().toLocaleString();
      historique.unshift({
        type: "Retrait",
        montant: montant,
        date: date
      });

      localStorage.setItem("historiqueWave", JSON.stringify(historique));
      afficherHistorique();

      const toastEl = document.getElementById('toastTransfert');
      const toastMessage = document.getElementById('toastMessage');
      toastMessage.innerText = `Retrait de ${formatMontant(montant)} effectué avec succès.`;
      const toast = new bootstrap.Toast(toastEl, { delay: 4000 });
      toast.show();

      const modal = bootstrap.Modal.getInstance(document.getElementById("retraitModal"));
      modal.hide();
      document.getElementById("formRetrait").reset();
    });

    document.getElementById("voirPlusBtn").addEventListener("click", () => {
   page++;
   afficherHistorique();
  });
    const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", () => {
  const recherche = searchInput.value.toLowerCase(); // tout en minuscules pour éviter les majuscules

  const historiqueFiltre = historique.filter(item => {
    // Vérifie si le destinataire contient la recherche
    return item.destinataire && item.destinataire.toLowerCase().includes(recherche);
  });

  afficherHistorique(historiqueFiltre); // on passera un tableau filtré
});
