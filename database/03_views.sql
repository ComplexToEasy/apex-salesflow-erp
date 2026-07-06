-- Apex SalesFlow ERP - Views

CREATE OR REPLACE VIEW vw_stock_summary AS
SELECT
  sl.branch_id,
  b.branch_name,
  sl.warehouse_id,
  w.warehouse_name,
  sl.item_id,
  i.item_code,
  i.item_name,
  i.uom,
  SUM(CASE
    WHEN sl.trx_type IN ('OPENING','PURCHASE','SALE_RETURN','ADJUST_IN') THEN sl.qty
    WHEN sl.trx_type IN ('SALE','ADJUST_OUT','DELIVERY') THEN -sl.qty
    ELSE 0
  END) AS stock_qty,
  MAX(i.trade_price) AS trade_price,
  SUM(CASE
    WHEN sl.trx_type IN ('OPENING','PURCHASE','SALE_RETURN','ADJUST_IN') THEN sl.qty
    WHEN sl.trx_type IN ('SALE','ADJUST_OUT','DELIVERY') THEN -sl.qty
    ELSE 0
  END) * MAX(i.trade_price) AS stock_value
FROM stock_ledger sl
JOIN branch_mstr b ON b.branch_id = sl.branch_id
JOIN warehouse_mstr w ON w.warehouse_id = sl.warehouse_id
JOIN item_mstr i ON i.item_id = sl.item_id
GROUP BY sl.branch_id, b.branch_name, sl.warehouse_id, w.warehouse_name, sl.item_id, i.item_code, i.item_name, i.uom;
/

CREATE OR REPLACE VIEW vw_dashboard_summary AS
SELECT
  (SELECT COUNT(*) FROM customer_mstr WHERE is_active = 'Y') AS total_customers,
  (SELECT COUNT(*) FROM item_mstr WHERE is_active = 'Y') AS total_products,
  (SELECT COUNT(*) FROM order_mstr WHERE TRUNC(order_date) = TRUNC(SYSDATE)) AS today_orders,
  (SELECT NVL(SUM(net_amount),0) FROM order_mstr WHERE TRUNC(order_date) = TRUNC(SYSDATE)) AS today_sales,
  (SELECT COUNT(*) FROM order_mstr WHERE order_status = 'PENDING') AS pending_orders,
  (SELECT NVL(SUM(amount_received),0) FROM recovery_mstr WHERE TRUNC(recovery_date) = TRUNC(SYSDATE)) AS today_recovery,
  (SELECT NVL(SUM(stock_value),0) FROM vw_stock_summary) AS stock_value
FROM dual;
/
