-- Development reset helper. This removes all transactional data only.
DELETE FROM recovery_mstr;
DELETE FROM delivery_dtl;
DELETE FROM delivery_mstr;
DELETE FROM order_dtl;
DELETE FROM order_mstr;
DELETE FROM stock_ledger WHERE trx_type <> 'OPENING';
COMMIT;
