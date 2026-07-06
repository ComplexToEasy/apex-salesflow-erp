-- Apex SalesFlow ERP - Oracle 12c Schema
-- Connect as: APEX_SALESFLOW

SET DEFINE OFF;

-- Drop existing objects safely during development
BEGIN
  FOR t IN (SELECT table_name FROM user_tables WHERE table_name IN (
    'RECOVERY_MSTR','DELIVERY_DTL','DELIVERY_MSTR','ORDER_DTL','ORDER_MSTR','STOCK_LEDGER',
    'ITEM_MSTR','ITEM_CATEGORY','CUSTOMER_MSTR','ROUTE_MSTR','AREA_MSTR','SALESMAN_MSTR',
    'APP_USERS','WAREHOUSE_MSTR','BRANCH_MSTR','COMPANY_SETUP'
  )) LOOP
    EXECUTE IMMEDIATE 'DROP TABLE ' || t.table_name || ' CASCADE CONSTRAINTS';
  END LOOP;
END;
/

BEGIN
  FOR s IN (SELECT sequence_name FROM user_sequences WHERE sequence_name LIKE '%_SEQ') LOOP
    EXECUTE IMMEDIATE 'DROP SEQUENCE ' || s.sequence_name;
  END LOOP;
END;
/

CREATE TABLE company_setup (
  company_id       NUMBER PRIMARY KEY,
  company_name     VARCHAR2(150) NOT NULL,
  address          VARCHAR2(250),
  phone_no         VARCHAR2(50),
  email            VARCHAR2(100),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE company_setup_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_company_setup_bi
BEFORE INSERT ON company_setup
FOR EACH ROW
BEGIN
  IF :NEW.company_id IS NULL THEN
    SELECT company_setup_seq.NEXTVAL INTO :NEW.company_id FROM dual;
  END IF;
END;
/

CREATE TABLE branch_mstr (
  branch_id        NUMBER PRIMARY KEY,
  company_id       NUMBER NOT NULL REFERENCES company_setup(company_id),
  branch_code      VARCHAR2(30) UNIQUE NOT NULL,
  branch_name      VARCHAR2(120) NOT NULL,
  address          VARCHAR2(250),
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE branch_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_branch_mstr_bi
BEFORE INSERT ON branch_mstr
FOR EACH ROW
BEGIN
  IF :NEW.branch_id IS NULL THEN
    SELECT branch_mstr_seq.NEXTVAL INTO :NEW.branch_id FROM dual;
  END IF;
END;
/

CREATE TABLE warehouse_mstr (
  warehouse_id     NUMBER PRIMARY KEY,
  branch_id        NUMBER NOT NULL REFERENCES branch_mstr(branch_id),
  warehouse_code   VARCHAR2(30) UNIQUE NOT NULL,
  warehouse_name   VARCHAR2(120) NOT NULL,
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE warehouse_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_warehouse_mstr_bi
BEFORE INSERT ON warehouse_mstr
FOR EACH ROW
BEGIN
  IF :NEW.warehouse_id IS NULL THEN
    SELECT warehouse_mstr_seq.NEXTVAL INTO :NEW.warehouse_id FROM dual;
  END IF;
END;
/

CREATE TABLE app_users (
  user_id          NUMBER PRIMARY KEY,
  full_name        VARCHAR2(120) NOT NULL,
  username         VARCHAR2(50) UNIQUE NOT NULL,
  password_hash    VARCHAR2(255) NOT NULL,
  role_code        VARCHAR2(30) DEFAULT 'ADMIN' NOT NULL,
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE app_users_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_app_users_bi
BEFORE INSERT ON app_users
FOR EACH ROW
BEGIN
  IF :NEW.user_id IS NULL THEN
    SELECT app_users_seq.NEXTVAL INTO :NEW.user_id FROM dual;
  END IF;
END;
/

CREATE TABLE salesman_mstr (
  salesman_id      NUMBER PRIMARY KEY,
  branch_id        NUMBER NOT NULL REFERENCES branch_mstr(branch_id),
  salesman_code    VARCHAR2(30) UNIQUE NOT NULL,
  salesman_name    VARCHAR2(120) NOT NULL,
  mobile_no        VARCHAR2(50),
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE salesman_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_salesman_mstr_bi
BEFORE INSERT ON salesman_mstr
FOR EACH ROW
BEGIN
  IF :NEW.salesman_id IS NULL THEN
    SELECT salesman_mstr_seq.NEXTVAL INTO :NEW.salesman_id FROM dual;
  END IF;
END;
/

CREATE TABLE area_mstr (
  area_id          NUMBER PRIMARY KEY,
  branch_id        NUMBER NOT NULL REFERENCES branch_mstr(branch_id),
  area_code        VARCHAR2(30) UNIQUE NOT NULL,
  area_name        VARCHAR2(120) NOT NULL,
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE area_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_area_mstr_bi
BEFORE INSERT ON area_mstr
FOR EACH ROW
BEGIN
  IF :NEW.area_id IS NULL THEN
    SELECT area_mstr_seq.NEXTVAL INTO :NEW.area_id FROM dual;
  END IF;
END;
/

CREATE TABLE route_mstr (
  route_id         NUMBER PRIMARY KEY,
  area_id          NUMBER NOT NULL REFERENCES area_mstr(area_id),
  salesman_id      NUMBER REFERENCES salesman_mstr(salesman_id),
  route_code       VARCHAR2(30) UNIQUE NOT NULL,
  route_name       VARCHAR2(120) NOT NULL,
  pjp_day          VARCHAR2(15),
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE route_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_route_mstr_bi
BEFORE INSERT ON route_mstr
FOR EACH ROW
BEGIN
  IF :NEW.route_id IS NULL THEN
    SELECT route_mstr_seq.NEXTVAL INTO :NEW.route_id FROM dual;
  END IF;
END;
/

CREATE TABLE customer_mstr (
  customer_id      NUMBER PRIMARY KEY,
  route_id         NUMBER REFERENCES route_mstr(route_id),
  customer_code    VARCHAR2(30) UNIQUE NOT NULL,
  shop_name        VARCHAR2(150) NOT NULL,
  owner_name       VARCHAR2(120),
  mobile_no        VARCHAR2(50),
  address          VARCHAR2(250),
  credit_limit     NUMBER(14,2) DEFAULT 0,
  current_balance  NUMBER(14,2) DEFAULT 0,
  geo_lat          NUMBER(12,8),
  geo_lng          NUMBER(12,8),
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE customer_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_customer_mstr_bi
BEFORE INSERT ON customer_mstr
FOR EACH ROW
BEGIN
  IF :NEW.customer_id IS NULL THEN
    SELECT customer_mstr_seq.NEXTVAL INTO :NEW.customer_id FROM dual;
  END IF;
END;
/

CREATE TABLE item_category (
  category_id      NUMBER PRIMARY KEY,
  category_code    VARCHAR2(30) UNIQUE NOT NULL,
  category_name    VARCHAR2(120) NOT NULL,
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE item_category_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_item_category_bi
BEFORE INSERT ON item_category
FOR EACH ROW
BEGIN
  IF :NEW.category_id IS NULL THEN
    SELECT item_category_seq.NEXTVAL INTO :NEW.category_id FROM dual;
  END IF;
END;
/

CREATE TABLE item_mstr (
  item_id          NUMBER PRIMARY KEY,
  category_id      NUMBER REFERENCES item_category(category_id),
  item_code        VARCHAR2(50) UNIQUE NOT NULL,
  item_name        VARCHAR2(180) NOT NULL,
  uom              VARCHAR2(20) DEFAULT 'PCS' NOT NULL,
  trade_price      NUMBER(14,2) DEFAULT 0,
  retail_price     NUMBER(14,2) DEFAULT 0,
  tax_percent      NUMBER(8,2) DEFAULT 0,
  is_active        CHAR(1) DEFAULT 'Y' CHECK (is_active IN ('Y','N')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE item_mstr_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_item_mstr_bi
BEFORE INSERT ON item_mstr
FOR EACH ROW
BEGIN
  IF :NEW.item_id IS NULL THEN
    SELECT item_mstr_seq.NEXTVAL INTO :NEW.item_id FROM dual;
  END IF;
END;
/

CREATE TABLE stock_ledger (
  stock_id         NUMBER PRIMARY KEY,
  branch_id        NUMBER NOT NULL REFERENCES branch_mstr(branch_id),
  warehouse_id     NUMBER NOT NULL REFERENCES warehouse_mstr(warehouse_id),
  item_id          NUMBER NOT NULL REFERENCES item_mstr(item_id),
  trx_date         DATE DEFAULT SYSDATE NOT NULL,
  trx_type         VARCHAR2(30) NOT NULL,
  ref_no           VARCHAR2(50),
  qty              NUMBER(14,2) NOT NULL,
  rate             NUMBER(14,2) DEFAULT 0,
  remarks          VARCHAR2(250),
  created_at       DATE DEFAULT SYSDATE,
  CONSTRAINT chk_stock_type CHECK (trx_type IN ('OPENING','PURCHASE','SALE','SALE_RETURN','ADJUST_IN','ADJUST_OUT','DELIVERY'))
);
CREATE SEQUENCE stock_ledger_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_stock_ledger_bi
BEFORE INSERT ON stock_ledger
FOR EACH ROW
BEGIN
  IF :NEW.stock_id IS NULL THEN
    SELECT stock_ledger_seq.NEXTVAL INTO :NEW.stock_id FROM dual;
  END IF;
END;
/

CREATE TABLE order_mstr (
  order_id         NUMBER PRIMARY KEY,
  order_no         VARCHAR2(50) UNIQUE NOT NULL,
  order_date       DATE DEFAULT SYSDATE NOT NULL,
  customer_id      NUMBER NOT NULL REFERENCES customer_mstr(customer_id),
  salesman_id      NUMBER REFERENCES salesman_mstr(salesman_id),
  order_status     VARCHAR2(30) DEFAULT 'PENDING' CHECK (order_status IN ('PENDING','APPROVED','DELIVERED','CANCELLED')),
  gross_amount     NUMBER(14,2) DEFAULT 0,
  discount_amount  NUMBER(14,2) DEFAULT 0,
  net_amount       NUMBER(14,2) DEFAULT 0,
  remarks          VARCHAR2(250),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE order_mstr_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE order_dtl (
  order_dtl_id     NUMBER PRIMARY KEY,
  order_id         NUMBER NOT NULL REFERENCES order_mstr(order_id) ON DELETE CASCADE,
  item_id          NUMBER NOT NULL REFERENCES item_mstr(item_id),
  qty              NUMBER(14,2) NOT NULL,
  rate             NUMBER(14,2) NOT NULL,
  discount_amount  NUMBER(14,2) DEFAULT 0,
  line_total       NUMBER(14,2) NOT NULL,
  CONSTRAINT uq_order_item UNIQUE (order_id, item_id)
);
CREATE SEQUENCE order_dtl_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_order_dtl_bi
BEFORE INSERT ON order_dtl
FOR EACH ROW
BEGIN
  IF :NEW.order_dtl_id IS NULL THEN
    SELECT order_dtl_seq.NEXTVAL INTO :NEW.order_dtl_id FROM dual;
  END IF;
END;
/

CREATE TABLE delivery_mstr (
  delivery_id      NUMBER PRIMARY KEY,
  delivery_no      VARCHAR2(50) UNIQUE NOT NULL,
  delivery_date    DATE DEFAULT SYSDATE NOT NULL,
  order_id         NUMBER REFERENCES order_mstr(order_id),
  delivery_status  VARCHAR2(30) DEFAULT 'PENDING' CHECK (delivery_status IN ('PENDING','DISPATCHED','DELIVERED','CANCELLED')),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE delivery_mstr_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE delivery_dtl (
  delivery_dtl_id  NUMBER PRIMARY KEY,
  delivery_id      NUMBER NOT NULL REFERENCES delivery_mstr(delivery_id) ON DELETE CASCADE,
  item_id          NUMBER NOT NULL REFERENCES item_mstr(item_id),
  qty              NUMBER(14,2) NOT NULL,
  rate             NUMBER(14,2) DEFAULT 0
);
CREATE SEQUENCE delivery_dtl_seq START WITH 1 INCREMENT BY 1;
CREATE OR REPLACE TRIGGER trg_delivery_dtl_bi
BEFORE INSERT ON delivery_dtl
FOR EACH ROW
BEGIN
  IF :NEW.delivery_dtl_id IS NULL THEN
    SELECT delivery_dtl_seq.NEXTVAL INTO :NEW.delivery_dtl_id FROM dual;
  END IF;
END;
/

CREATE TABLE recovery_mstr (
  recovery_id      NUMBER PRIMARY KEY,
  recovery_no      VARCHAR2(50) UNIQUE NOT NULL,
  recovery_date    DATE DEFAULT SYSDATE NOT NULL,
  customer_id      NUMBER NOT NULL REFERENCES customer_mstr(customer_id),
  salesman_id      NUMBER REFERENCES salesman_mstr(salesman_id),
  amount_received  NUMBER(14,2) NOT NULL,
  payment_mode     VARCHAR2(30) DEFAULT 'CASH' CHECK (payment_mode IN ('CASH','CHEQUE','BANK','ONLINE')),
  remarks          VARCHAR2(250),
  created_at       DATE DEFAULT SYSDATE
);
CREATE SEQUENCE recovery_mstr_seq START WITH 1 INCREMENT BY 1;

COMMIT;
