const express = require("express");
console.log("YENI SERVER CALISTI");

const sql = require("mssql");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const config = {

    server: "127.0.0.1",

    port: 1433,

    user: "sa",

    password: "1234",

    database: "FitH",

    options: {
        trustServerCertificate: true,
        encrypt: false
    }

};


sql.connect(config)
.then(() => {

    console.log("SQL Baglandi");

})
.catch(err => {

    console.log("SQL Hatasi:");
    console.log(err);

});



app.post("/login", async (req, res) => {

    console.log("LOGIN ISTEGI GELDI");

    const { email, sifre, role } = req.body;

    try{

        const result = await sql.query(`

    SELECT *
    FROM KULLANICI
    WHERE email='${email}'
    AND sifre_hash='${sifre}'
    AND rol_id =

    ${
        role === "Kullanıcı"
        ? 1
        : role === "Diyetisyen"
        ? 2
        : 3
    }

`);
console.log(result.recordset);
console.log(result.recordset[0]);
       if(result.recordset.length > 0){

    res.json({

        success: true,

        user: result.recordset[0]

    });

}

        else{

            res.json({
                success: false
            });

        }

    }

    catch(err){

        console.log(err);

        res.status(500).send("Sunucu hatasi");

    }

});

app.post("/register", async (req, res) => {

    const {

        ad,
        soyad,
        email,
        sifre,
        yas,
        boy,
        kilo,
        rol

    } = req.body;

    try{

        let rolId = 1;

if(rol === "Diyetisyen"){

    rolId = 2;

}

else if(rol === "Yönetici"){

    rolId = 3;

}

await sql.query(`

    INSERT INTO KULLANICI
    (
        ad,
        soyad,
        email,
        sifre_hash,
        yas,
        boy,
        kilo,
        durum,
        rol_id
    )

    VALUES
    (

        '${ad}',
        '${soyad}',
        '${email}',
        '${sifre}',
        ${yas},
        ${boy},
        ${kilo},
        'Aktif',
        ${rolId}

    )

`);

        res.json({
            success: true
        });

    }

    catch(err){

        console.log(err);

        res.json({
            success: false
        });

    }

});

app.post("/ogun-ekle", async (req, res) => {

    const {

        besinAdi,
        kalori,
        ogunTuru,
        kullaniciId

    } = req.body;

    if(kalori < 0){

        return res.json({

            success: false,

            message:
            "Kalori negatif olamaz"

        });

    }

    try{

        await sql.query(`

            INSERT INTO OGUNLER
            (
                besin_adi,
                kalori,
                ogun_turu,
                kullanici_id
            )

            VALUES
            (

                '${besinAdi}',
                ${kalori},
                '${ogunTuru}',
                ${kullaniciId}

            )

        `);

        res.json({

            success: true

        });

    }

    catch(err){

        console.log(err);

        res.json({

            success: false

        });

    }

});

app.get("/ogunler/:id", async (req, res) => {

    try{

        const kullaniciId =
        req.params.id;

        const result =
        await sql.query(`

            SELECT *
            FROM OGUNLER

            WHERE kullanici_id =
            ${kullaniciId}

        `);

        res.json(result.recordset);

    }

    catch(err){

        console.log(err);

        res.json([]);

    }

});

app.get("/toplam-danisan/:id", async (req, res) => {

    const id = req.params.id;

    try{

        const result = await sql.query(`

            SELECT COUNT(*) AS toplam
            FROM DIYETISYEN_DANISAN
            WHERE diyetisyen_id = ${id}

        `);

        res.json(result.recordset[0]);

    }

    catch(err){

        console.log(err);

        res.json({
            toplam: 0
        });

    }

});

app.get("/besinler", async (req, res) => {

    try{

        const result = await sql.query(`

            SELECT * FROM BESIN

        `);

        res.json(result.recordset);

    }

    catch(err){

        console.log(err);

    }

});

app.post("/sifre-degistir", async (req, res) => {

    const { email, yeniSifre } = req.body;

    try{

        await sql.query(`

            UPDATE KULLANICI
            SET sifre_hash='${yeniSifre}'
            WHERE email='${email}'

        `);

        res.json({

            success: true

        });

    }

    catch(err){

        console.log(err);

        res.json({

            success: false

        });

    }

});

app.get("/danisanlar/:id", async (req, res) => {

    const diyetisyenId = req.params.id;

    try{

        const result = await sql.query(`

            SELECT
            KULLANICI.*

            FROM DIYETISYEN_DANISAN

            INNER JOIN KULLANICI
            ON DIYETISYEN_DANISAN.kullanici_id =
            KULLANICI.kullanici_id

            WHERE DIYETISYEN_DANISAN.diyetisyen_id =
            ${diyetisyenId}

        `);

        res.json(result.recordset);

    }

    catch(err){

        console.log(err);

        res.json([]);

    }

});

app.post("/plan-kaydet", async (req, res) => {

    const {

        diyetisyenId,
        kullaniciId,
        planTuru,
        planDetayi

    } = req.body;

    try{

        await sql.query(`

            INSERT INTO PLANLAR
            (
                diyetisyen_id,
                kullanici_id,
                plan_turu,
                plan_detayi
            )

            VALUES
            (

                ${diyetisyenId},
                ${kullaniciId},
                '${planTuru}',
                '${planDetayi}'

            )

        `);

        res.json({

            success: true

        });

    }

    catch(err){

        console.log(err);

        res.json({

            success: false

        });

    }

});

app.get("/kullanici-plan/:id", async (req, res) => {

    const kullaniciId = req.params.id;

    try{

        const result = await sql.query(`

            SELECT TOP 1 *
            FROM PLANLAR
            WHERE kullanici_id = ${kullaniciId}
            ORDER BY tarih DESC

        `);

        if(result.recordset.length > 0){

            res.json(result.recordset[0]);

        }

        else{

            res.json(null);

        }

    }

    catch(err){

        console.log(err);

        res.json(null);

    }

});

app.get("/plan-sayisi/:id", async (req, res) => {

    const diyetisyenId = req.params.id;

    try{

        const result = await sql.query(`

            SELECT COUNT(*) AS toplamPlan
            FROM PLANLAR
            WHERE diyetisyen_id = ${diyetisyenId}

        `);

        res.json({

            toplamPlan:
            result.recordset[0].toplamPlan

        });

    }

    catch(err){

        console.log(err);

        res.json({

            toplamPlan: 0

        });

    }

});

app.get("/tum-kullanicilar", async (req, res) => {

    try{

        const result = await sql.query(`

            SELECT *
            FROM KULLANICI
            WHERE rol_id = 1

        `);

        res.json(result.recordset);

    }

    catch(err){

        console.log(err);

        res.json([]);

    }

});

app.get("/tum-diyetisyenler2", async (req, res) => {

    try{

        const result = await sql.query(`
            
            SELECT 
                kullanici_id,
                ad,
                soyad
            FROM KULLANICI
            WHERE rol_id = 2

        `);

        res.json(result.recordset);

    }

    catch(err){

        console.log(err);

        res.status(500).send("Sunucu hatası");

    }

});


app.delete("/kullanici-sil/:id", async (req, res) => {

    const id = req.params.id;

    try{

        await sql.query(`
            DELETE FROM DIYETISYEN_DANISAN
            WHERE kullanici_id = ${id}
        `);

        await sql.query(`
            DELETE FROM PLANLAR
            WHERE kullanici_id = ${id}
        `);

        await sql.query(`
            DELETE FROM OGUNLER
            WHERE kullanici_id = ${id}
        `);

        await sql.query(`
            DELETE FROM SU_TUKETIMI
            WHERE kullanici_id = ${id}
        `);

        await sql.query(`
            DELETE FROM SAGLIK_BILGISI
            WHERE kullanici_id = ${id}
        `);

        await sql.query(`
            DELETE FROM MESAJLAR
            WHERE gonderen_id = ${id}
            OR alici_id = ${id}
        `);

        await sql.query(`
            DELETE FROM KULLANICI
            WHERE kullanici_id = ${id}
        `);

        res.json({
            success: true
        });

    }

    catch(err){

        console.log(err);

        res.json({
            success: false
        });

    }

});

app.get("/admin-istatistik", async (req, res) => {

    try{

        const kullanici =
        await sql.query(`
            SELECT COUNT(*) AS toplam
            FROM KULLANICI
            WHERE rol_id = 1
        `);

        const diyetisyen =
        await sql.query(`
            SELECT COUNT(*) AS toplam
            FROM KULLANICI
            WHERE rol_id = 2
        `);

        const plan =
await sql.query(`
    SELECT COUNT(*) AS toplam
    FROM PLANLAR
`);

        res.json({

            toplamKullanici:
            kullanici.recordset[0].toplam,

            toplamDiyetisyen:
            diyetisyen.recordset[0].toplam,

            toplamPlan:
            plan.recordset[0].toplam

        });

    }

    catch(err){

        console.log(err);

        res.status(500).send("Sunucu hatası");

    }

});

app.listen(3000, () => {

    console.log("Server Calisti");

});