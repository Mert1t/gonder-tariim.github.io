window.farmData = [];
    window.currentSelectedFieldId = null;

    const incomeCategories = ["Mahsul Satışı", "Tarla Kira Geliri", "Devlet Desteği", "Diğer Gelir"];
    const expenseCategories = ["Tohum Masrafı", "Gübre Masrafı (Katı/Sıvı)", "İlaçlama Masrafı", "Mazot & Akaryakıt", "Biçerdöver & Hasat", "Tarla Kira Masrafı", "Diğer Masraf"];

    function getBadgeClass(crop) {
        if(crop.includes("Pancar")) return "badge-pancar";
        if(crop.includes("Nohut")) return "badge-nohut";
        if(crop.includes("Buğday") || crop.includes("Ekin")) return "badge-ekin";
        if(crop.includes("Arpa")) return "badge-arpa";
        if(crop.includes("Kira")) return "badge-kira";
        return "badge-nadas";
    }

    window.renderFarmGrid = function() {
        const grid = document.getElementById('fieldGrid');
        grid.innerHTML = window.farmData.map(f => `
            <div class="field-card" onclick="openFieldDetail(${f.id})">
                <div class="card-top">
                    <span class="badge ${getBadgeClass(f.crop)}">${f.crop}</span>
                    <span class="field-size">${f.area} Da</span>
                </div>
                <div>
                    <div class="field-name-center">${f.name}</div>
                    <div style="font-size: 11.5px; color: #64748b;">${(f.operations || []).length} Uygulama • ${(f.finances || []).length} Muhasebe</div>
                </div>
                <div class="card-bottom">Defteri & Haritayı Aç ➜</div>
            </div>
        `).join('') + `
            <div class="add-field-card" onclick="openNewFieldModal()">
                <div class="icon">+</div>
                <span>Yeni Tarla Ekle</span>
            </div>
        `;
    };

    window.renderGlobalSummary = function() {
        let totalArea = window.farmData.reduce((sum, f) => sum + (parseFloat(f.area) || 0), 0);
        let totalIncome = 0;
        let totalExpense = 0;

        window.farmData.forEach(f => {
            (f.finances || []).forEach(fin => {
                if(fin.type === "Gelir") totalIncome += fin.amount;
                if(fin.type === "Gider") totalExpense += fin.amount;
            });
        });

        document.getElementById('farmTotalArea').innerText = totalArea + " Da";
        document.getElementById('farmTotalIncome').innerText = totalIncome.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + " ₺";
        document.getElementById('farmTotalExpense').innerText = totalExpense.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + " ₺";
        document.getElementById('farmNetProfit').innerText = (totalIncome - totalExpense).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + " ₺";
    };

    function handleFinanceTypeChange() {
        const type = document.getElementById('finType').value;
        const catSelect = document.getElementById('finCategory');
        catSelect.innerHTML = "";

        const list = type === "Gelir" ? incomeCategories : expenseCategories;
        list.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c;
            opt.innerText = c;
            catSelect.appendChild(opt);
        });

        handleCategoryChange();
    }

    function needsKg(type, category) {
        return (type === "Gelir" && category === "Mahsul Satışı") ||
               (type === "Gider" && (category === "Tohum Masrafı" || category === "Gübre Masrafı (Katı/Sıvı)"));
    }

    function isSeedExpense(type, category) {
        return type === "Gider" && category === "Tohum Masrafı";
    }

    // Seçili tarlanın "Tohum, Gübre & İlaç" sekmesindeki toplam tohum miktarı (kg)
    function getCurrentSeedTotalKg() {
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if (!field) return 0;
        const perDa = (field.operations || []).reduce((s, o) => s + (parseFloat(o.seedPerDa) || 0), 0);
        return Math.round(perDa * (parseFloat(field.area) || 0));
    }

    function kgLabels(type, category) {
        if (type === "Gelir") return ["Satılan Miktar (Kg)", "Kg Satış Fiyatı (₺)"];
        if (isSeedExpense(type, category)) {
            return [
                getCurrentSeedTotalKg() > 0 ? "Toplam Tohum (Kg) - tarla kaydından" : "Toplam Tohum (Kg) - kayıt yok, elle girin",
                "Tohum Kg Fiyatı (₺)"
            ];
        }
        return ["Alınan Miktar (Kg)", "Kg Alış Fiyatı (₺)"];
    }

    function handleCategoryChange() {
        const type = document.getElementById('finType').value;
        const category = document.getElementById('finCategory').value;
        const show = needsKg(type, category);
        const [kgText, priceText] = kgLabels(type, category);

        document.querySelector('#groupCropKg label').innerText = kgText;
        document.querySelector('#groupCropPrice label').innerText = priceText;
        document.getElementById('groupCropKg').style.display = show ? "flex" : "none";
        document.getElementById('groupCropPrice').style.display = show ? "flex" : "none";

        // Kategori değişince eski kg/fiyat kalmasın; tohum masrafında kg tarla kaydından gelsin
        document.getElementById('finCropKg').value = '';
        document.getElementById('finCropPrice').value = '';
        if (isSeedExpense(type, category)) {
            const seedKg = getCurrentSeedTotalKg();
            if (seedKg > 0) document.getElementById('finCropKg').value = seedKg;
        }
    }

    function calculateCropTotal() {
        const kg = parseFloat(document.getElementById('finCropKg').value) || 0;
        const price = parseFloat(document.getElementById('finCropPrice').value) || 0;
        if (kg > 0 && price > 0) {
            document.getElementById('finAmount').value = (kg * price).toFixed(2);
        }
    }

    function openNewFieldModal() {
        document.getElementById('newFieldModal').classList.add('active');
    }
    function closeNewFieldModal() {
        document.getElementById('newFieldModal').classList.remove('active');
    }

    function saveNewField(e) {
        e.preventDefault();
        const newField = {
            id: Date.now(),
            name: document.getElementById('newFieldName').value,
            area: parseFloat(document.getElementById('newFieldArea').value) || 0,
            crop: document.getElementById('newFieldCrop').value,
            mapUrl: document.getElementById('newFieldMapUrl').value.trim(),
            operations: [],
            finances: []
        };
        window.farmData.push(newField);
        window.saveToCloud();
        closeNewFieldModal();
        e.target.reset();
    }

    function openFieldDetail(fieldId) {
        window.currentSelectedFieldId = fieldId;
        const field = window.farmData.find(f => f.id === fieldId);
        if(!field) return;

        document.getElementById('modalFieldTitle').innerText = field.name;
        document.getElementById('modalFieldSub').innerText = `${field.area} Dönüm • ${field.crop}`;
        document.getElementById('fStatCrop').innerText = field.crop;

        const btnParsel = document.getElementById('btnParselSorgu');
        btnParsel.href = field.mapUrl || "https://parselsorgu.tkgm.gov.tr/";

        document.getElementById('opDate').valueAsDate = new Date();
        document.getElementById('finDate').valueAsDate = new Date();

        handleFinanceTypeChange();
        window.renderFieldDetails(field);
        document.getElementById('fieldDetailModal').classList.add('active');
    }

    function closeFieldDetailModal() {
        document.getElementById('fieldDetailModal').classList.remove('active');
        window.currentSelectedFieldId = null;
    }

    // TARLA DÜZENLEME
    function openEditFieldModal() {
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;

        document.getElementById('editFieldName').value = field.name;
        document.getElementById('editFieldArea').value = field.area;
        document.getElementById('editFieldCrop').value = field.crop;
        document.getElementById('editFieldMapUrl').value = field.mapUrl || "";

        document.getElementById('editFieldModal').classList.add('active');
    }

    function closeEditFieldModal() {
        document.getElementById('editFieldModal').classList.remove('active');
    }

    function saveEditedField(e) {
        e.preventDefault();
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;

        field.name = document.getElementById('editFieldName').value;
        field.area = parseFloat(document.getElementById('editFieldArea').value) || 0;
        field.crop = document.getElementById('editFieldCrop').value;
        field.mapUrl = document.getElementById('editFieldMapUrl').value.trim();

        window.saveToCloud();
        closeEditFieldModal();
        openFieldDetail(field.id);
    }

    // SAHA İŞLEMİ DÜZENLEME
    function openEditOpModal(opId) {
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;
        const op = (field.operations || []).find(o => o.id === opId);
        if(!op) return;

        document.getElementById('editOpId').value = op.id;
        document.getElementById('editOpDate').value = op.date;
        document.getElementById('editOpSeedType').value = op.seedType === '-' ? '' : op.seedType;
        document.getElementById('editOpSeedPerDa').value = op.seedPerDa || '';
        document.getElementById('editOpFertType').value = op.fertType === '-' ? '' : op.fertType;
        document.getElementById('editOpFertPerDa').value = op.fertPerDa || '';
        document.getElementById('editOpLiquidFert').value = op.liquidFert === '-' ? '' : op.liquidFert;
        document.getElementById('editOpPesticide').value = op.pesticide === '-' ? '' : op.pesticide;

        document.getElementById('editOpModal').classList.add('active');
    }

    function closeEditOpModal() {
        document.getElementById('editOpModal').classList.remove('active');
    }

    function saveEditedOp(e) {
        e.preventDefault();
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;

        const opId = parseInt(document.getElementById('editOpId').value);
        const op = (field.operations || []).find(o => o.id === opId);
        if(!op) return;

        op.date = document.getElementById('editOpDate').value;
        op.seedType = document.getElementById('editOpSeedType').value || '-';
        op.seedPerDa = parseFloat(document.getElementById('editOpSeedPerDa').value) || 0;
        op.fertType = document.getElementById('editOpFertType').value || '-';
        op.fertPerDa = parseFloat(document.getElementById('editOpFertPerDa').value) || 0;
        op.liquidFert = document.getElementById('editOpLiquidFert').value || '-';
        op.pesticide = document.getElementById('editOpPesticide').value || '-';

        window.saveToCloud();
        closeEditOpModal();
        window.renderFieldDetails(field);
    }

    // FİNANS İŞLEMİ DÜZENLEME
    function handleEditFinanceTypeChange() {
        const type = document.getElementById('editFinType').value;
        const catSelect = document.getElementById('editFinCategory');
        catSelect.innerHTML = "";

        const list = type === "Gelir" ? incomeCategories : expenseCategories;
        list.forEach(c => {
            const opt = document.createElement("option");
            opt.value = c;
            opt.innerText = c;
            catSelect.appendChild(opt);
        });

        handleEditCategoryChange();
    }

    function handleEditCategoryChange() {
        const type = document.getElementById('editFinType').value;
        const category = document.getElementById('editFinCategory').value;
        const show = needsKg(type, category);
        const [kgText, priceText] = kgLabels(type, category);

        const labels = document.querySelectorAll('#groupEditCropKg label');
        labels[0].innerText = kgText;
        labels[1].innerText = priceText;
        document.getElementById('groupEditCropKg').style.display = show ? "grid" : "none";

        // Kategori değişince eski kg/fiyat kalmasın; tohum masrafında kg tarla kaydından gelsin
        document.getElementById('editFinCropKg').value = '';
        document.getElementById('editFinCropPrice').value = '';
        if (isSeedExpense(type, category)) {
            const seedKg = getCurrentSeedTotalKg();
            if (seedKg > 0) document.getElementById('editFinCropKg').value = seedKg;
        }
    }

    function calculateEditCropTotal() {
        const kg = parseFloat(document.getElementById('editFinCropKg').value) || 0;
        const price = parseFloat(document.getElementById('editFinCropPrice').value) || 0;
        if (kg > 0 && price > 0) {
            document.getElementById('editFinAmount').value = (kg * price).toFixed(2);
        }
    }

    function openEditFinModal(finId) {
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;
        const fin = (field.finances || []).find(f => f.id === finId);
        if(!fin) return;

        document.getElementById('editFinId').value = fin.id;
        document.getElementById('editFinDate').value = fin.date;
        document.getElementById('editFinType').value = fin.type;

        handleEditFinanceTypeChange();
        document.getElementById('editFinCategory').value = fin.category;
        handleEditCategoryChange();

        document.getElementById('editFinCropKg').value = fin.cropKg || (isSeedExpense(fin.type, fin.category) ? (getCurrentSeedTotalKg() || '') : '');
        document.getElementById('editFinCropPrice').value = fin.cropPrice || '';
        document.getElementById('editFinDesc').value = fin.desc || '';
        document.getElementById('editFinAmount').value = fin.amount || '';

        document.getElementById('editFinModal').classList.add('active');
    }

    function closeEditFinModal() {
        document.getElementById('editFinModal').classList.remove('active');
    }

    function saveEditedFin(e) {
        e.preventDefault();
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;

        const finId = parseInt(document.getElementById('editFinId').value);
        const fin = (field.finances || []).find(f => f.id === finId);
        if(!fin) return;

        fin.date = document.getElementById('editFinDate').value;
        fin.type = document.getElementById('editFinType').value;
        fin.category = document.getElementById('editFinCategory').value;
        fin.cropKg = parseFloat(document.getElementById('editFinCropKg').value) || 0;
        fin.cropPrice = parseFloat(document.getElementById('editFinCropPrice').value) || 0;
        fin.desc = document.getElementById('editFinDesc').value;
        fin.amount = parseFloat(document.getElementById('editFinAmount').value) || 0;

        window.saveToCloud();
        closeEditFinModal();
        window.renderFieldDetails(field);
    }

    window.renderFieldDetails = function(field) {
        let income = (field.finances || []).filter(f => f.type === "Gelir").reduce((s, i) => s + i.amount, 0);
        let expense = (field.finances || []).filter(f => f.type === "Gider").reduce((s, i) => s + i.amount, 0);

        let totalCropKg = (field.finances || [])
            .filter(f => f.type === "Gelir" && f.cropKg > 0)
            .reduce((s, i) => s + i.cropKg, 0);

        document.getElementById('fStatHarvest').innerText = totalCropKg > 0 ? `${(totalCropKg / 1000).toFixed(1)} Ton` : '0 Ton';
        document.getElementById('fStatIncome').innerText = income.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + " ₺";
        document.getElementById('fStatExpense').innerText = expense.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + " ₺";

        const opsBody = document.getElementById('fieldOpsBody');
        opsBody.innerHTML = (!field.operations || field.operations.length === 0) 
            ? '<tr><td colspan="6" style="text-align:center; color:#94a3b8;">Henüz saha kaydı yok.</td></tr>'
            : field.operations.map(o => `
            <tr>
                <td>${o.date}</td>
                <td>${o.seedType !== '-' ? `<strong>${o.seedType}</strong> (${o.seedPerDa} kg/da | ${(o.seedPerDa * field.area).toFixed(0)} kg)` : '-'}</td>
                <td>${o.fertType !== '-' ? `<strong>${o.fertType}</strong> (${o.fertPerDa} kg/da | ${(o.fertPerDa * field.area).toFixed(0)} kg)` : '-'}</td>
                <td>${o.liquidFert || '-'}</td>
                <td>${o.pesticide || '-'}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-warning" style="padding: 4px 8px; font-size: 11px;" onclick="openEditOpModal(${o.id})">✏️</button>
                        <button class="btn btn-danger" style="padding: 4px 8px; font-size: 11px;" onclick="deleteFieldOp(${o.id})">Sil</button>
                    </div>
                </td>
            </tr>
        `).join('');

        const finBody = document.getElementById('fieldFinBody');
        finBody.innerHTML = (!field.finances || field.finances.length === 0)
            ? '<tr><td colspan="7" style="text-align:center; color:#94a3b8;">Henüz muhasebe kaydı yok.</td></tr>'
            : field.finances.map(f => `
                <tr>
                    <td>${f.date}</td>
                    <td><span style="font-weight:700; color:${f.type === 'Gelir' ? 'var(--success)' : 'var(--danger)'};">${f.type}</span></td>
                    <td>${f.category}</td>
                    <td>${f.cropKg > 0 ? (f.type === 'Gelir' ? (f.cropKg / 1000).toFixed(1) + ' Ton' : f.cropKg.toLocaleString('tr-TR') + ' kg') + (f.cropPrice > 0 ? ' (' + f.cropPrice + ' ₺/kg)' : '') : '-'}</td>
                    <td>${f.desc}</td>
                    <td><strong>${f.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</strong></td>
                    <td>
                        <div class="action-btns">
                            <button class="btn btn-warning" style="padding: 4px 8px; font-size: 11px;" onclick="openEditFinModal(${f.id})">✏️</button>
                            <button class="btn btn-danger" style="padding: 4px 8px; font-size: 11px;" onclick="deleteFieldFin(${f.id})">Sil</button>
                        </div>
                    </td>
                </tr>
            `).join('');
    };

    function switchDetailTab(tabKey) {
        document.querySelectorAll('.d-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.d-tab-pane').forEach(p => p.classList.remove('active'));

        document.getElementById('btn-tab-' + tabKey).classList.add('active');
        document.getElementById('pane-' + tabKey).classList.add('active');

        // Gelir/Gider sekmesine geçince tohum miktarı güncel kayıtlardan yeniden alınsın
        if (tabKey === 'fin') handleCategoryChange();
    }

    function addFieldOperation(e) {
        e.preventDefault();
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;

        if(!field.operations) field.operations = [];

        const newOp = {
            id: Date.now(),
            date: document.getElementById('opDate').value,
            seedType: document.getElementById('opSeedType').value || '-',
            seedPerDa: parseFloat(document.getElementById('opSeedPerDa').value) || 0,
            fertType: document.getElementById('opFertType').value || '-',
            fertPerDa: parseFloat(document.getElementById('opFertPerDa').value) || 0,
            liquidFert: document.getElementById('opLiquidFert').value || '-',
            pesticide: document.getElementById('opPesticide').value || '-'
        };

        field.operations.unshift(newOp);
        window.saveToCloud();
        e.target.reset();
        document.getElementById('opDate').valueAsDate = new Date();
    }

    function addFieldFinance(e) {
        e.preventDefault();
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(!field) return;

        if(!field.finances) field.finances = [];

        const cropKg = parseFloat(document.getElementById('finCropKg').value) || 0;
        const cropPrice = parseFloat(document.getElementById('finCropPrice').value) || 0;

        const newFin = {
            id: Date.now(),
            date: document.getElementById('finDate').value,
            type: document.getElementById('finType').value,
            category: document.getElementById('finCategory').value,
            cropKg: cropKg,
            cropPrice: cropPrice,
            desc: document.getElementById('finDesc').value,
            amount: parseFloat(document.getElementById('finAmount').value) || 0
        };

        field.finances.unshift(newFin);
        window.saveToCloud();
        e.target.reset();
        document.getElementById('finDate').valueAsDate = new Date();
        handleFinanceTypeChange();
    }

    function deleteFieldOp(opId) {
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(field && confirm("Bu işlemi silmek istiyor musunuz?")) {
            field.operations = field.operations.filter(o => o.id !== opId);
            window.saveToCloud();
        }
    }

    function deleteFieldFin(finId) {
        const field = window.farmData.find(f => f.id === window.currentSelectedFieldId);
        if(field && confirm("Bu kaydı silmek istiyor musunuz?")) {
            field.finances = field.finances.filter(f => f.id !== finId);
            window.saveToCloud();
        }
    }

    function deleteCurrentField() {
        if(confirm("Tarlayı ve tüm kayıtlarını silmek istiyor musunuz?")) {
            window.farmData = window.farmData.filter(f => f.id !== window.currentSelectedFieldId);
            window.saveToCloud();
            closeFieldDetailModal();
        }
    }
