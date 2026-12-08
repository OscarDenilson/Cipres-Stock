const mysql = require('mysql2/promise');

(async () => {
    try {
        const pool = mysql.createPool({
            host: 'sql3.freesqldatabase.com',
            user: 'sql3823748',
            password: '7ntjSAfuDk',
            database: 'sql3823748',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        console.log("Checking tables...");
        const [tables] = await pool.query("SHOW TABLES");
        console.log(tables);

        // Let's create tickets table manually if it does not exist
        const createTickets = `
            CREATE TABLE IF NOT EXISTS tickets (
                id BIGINT NOT NULL AUTO_INCREMENT,
                issue_date DATETIME,
                total_amount DECIMAL(38,2),
                client_id BIGINT,
                PRIMARY KEY (id)
            ) ENGINE=InnoDB;
        `;
        const createTicketItems = `
            CREATE TABLE IF NOT EXISTS ticket_items (
                id BIGINT NOT NULL AUTO_INCREMENT,
                quantity INT,
                sub_total DECIMAL(38,2),
                unit_price DECIMAL(38,2),
                product_id BIGINT,
                ticket_id BIGINT,
                PRIMARY KEY (id)
            ) ENGINE=InnoDB;
        `;

        await pool.query(createTickets);
        console.log("Ensured tickets table exists.");
        await pool.query(createTicketItems);
        console.log("Ensured ticket_items table exists.");

        // Wait... client_id is a foreign key. We can add foreign keys but since this is just a quick fix we might not strictly need them if Hibernate ignores it,
        // BUT let's just make sure. Wait, let's add FKs just in case Hibernate demands them later.
        try {
            await pool.query(`ALTER TABLE tickets ADD CONSTRAINT FK_tickets_client FOREIGN KEY (client_id) REFERENCES clients (id)`);
        } catch(e) { console.log('FK client exists or failed: ', e.message); }

        try {
            await pool.query(`ALTER TABLE ticket_items ADD CONSTRAINT FK_ti_product FOREIGN KEY (product_id) REFERENCES products (id)`);
        } catch(e) { console.log('FK product exists or failed: ', e.message); }

        try {
            await pool.query(`ALTER TABLE ticket_items ADD CONSTRAINT FK_ti_ticket FOREIGN KEY (ticket_id) REFERENCES tickets (id)`);
        } catch(e) { console.log('FK ticket exists or failed: ', e.message); }

        console.log("Tables structure fixed!");
        pool.end();
    } catch(err) {
        console.error("DB Error: ", err);
    }
})();
