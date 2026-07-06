-- Apex SalesFlow ERP - Seed Data
-- Default user password is admin123. Change before production.

INSERT INTO company_setup (company_name, address, phone_no, email)
VALUES ('ApexSoft AI Technologies', 'Lahore, Pakistan', '+92-300-0000000', 'info@apexsoftaitech.net.pk');

INSERT INTO branch_mstr (company_id, branch_code, branch_name, address)
VALUES (1, 'LHR-01', 'Lahore Main Branch', 'Lahore');

INSERT INTO warehouse_mstr (branch_id, warehouse_code, warehouse_name)
VALUES (1, 'WH-01', 'Main Warehouse');

INSERT INTO app_users (full_name, username, password_hash, role_code)
VALUES ('Administrator', 'admin', 'admin123', 'ADMIN');

INSERT INTO salesman_mstr (branch_id, salesman_code, salesman_name, mobile_no)
VALUES (1, 'SM-001', 'Salesman One', '0300-0000001');

INSERT INTO salesman_mstr (branch_id, salesman_code, salesman_name, mobile_no)
VALUES (1, 'SM-002', 'Salesman Two', '0300-0000002');

INSERT INTO area_mstr (branch_id, area_code, area_name)
VALUES (1, 'AREA-001', 'Johar Town');

INSERT INTO area_mstr (branch_id, area_code, area_name)
VALUES (1, 'AREA-002', 'Model Town');

INSERT INTO route_mstr (area_id, salesman_id, route_code, route_name, pjp_day)
VALUES (1, 1, 'RT-001', 'Johar Town Route A', 'MONDAY');

INSERT INTO route_mstr (area_id, salesman_id, route_code, route_name, pjp_day)
VALUES (2, 2, 'RT-002', 'Model Town Route A', 'TUESDAY');

INSERT INTO customer_mstr (route_id, customer_code, shop_name, owner_name, mobile_no, address, credit_limit)
VALUES (1, 'CUST-001', 'Samee General Store', 'Muhammad Samee', '0300-1111111', 'Johar Town Lahore', 50000);

INSERT INTO customer_mstr (route_id, customer_code, shop_name, owner_name, mobile_no, address, credit_limit)
VALUES (2, 'CUST-002', 'Lahore Mart', 'Riaz Sb', '0300-2222222', 'Model Town Lahore', 75000);

INSERT INTO item_category (category_code, category_name) VALUES ('BEV', 'Beverages');
INSERT INTO item_category (category_code, category_name) VALUES ('DAIRY', 'Dairy Products');
INSERT INTO item_category (category_code, category_name) VALUES ('FOOD', 'Food Products');

INSERT INTO item_mstr (category_id, item_code, item_name, uom, trade_price, retail_price)
VALUES (1, 'ITM-001', 'Tea Premix 1kg', 'PKT', 950, 1050);
INSERT INTO item_mstr (category_id, item_code, item_name, uom, trade_price, retail_price)
VALUES (2, 'ITM-002', 'Milk Powder 900g', 'TIN', 1800, 1950);
INSERT INTO item_mstr (category_id, item_code, item_name, uom, trade_price, retail_price)
VALUES (3, 'ITM-003', 'Noodles Pack', 'BOX', 1250, 1400);
INSERT INTO item_mstr (category_id, item_code, item_name, uom, trade_price, retail_price)
VALUES (1, 'ITM-004', 'Coffee Sachet Box', 'BOX', 2200, 2400);

INSERT INTO stock_ledger (branch_id, warehouse_id, item_id, trx_type, ref_no, qty, rate, remarks)
VALUES (1, 1, 1, 'OPENING', 'OPN-001', 500, 950, 'Opening stock');
INSERT INTO stock_ledger (branch_id, warehouse_id, item_id, trx_type, ref_no, qty, rate, remarks)
VALUES (1, 1, 2, 'OPENING', 'OPN-001', 300, 1800, 'Opening stock');
INSERT INTO stock_ledger (branch_id, warehouse_id, item_id, trx_type, ref_no, qty, rate, remarks)
VALUES (1, 1, 3, 'OPENING', 'OPN-001', 800, 1250, 'Opening stock');
INSERT INTO stock_ledger (branch_id, warehouse_id, item_id, trx_type, ref_no, qty, rate, remarks)
VALUES (1, 1, 4, 'OPENING', 'OPN-001', 150, 2200, 'Opening stock');

COMMIT;
