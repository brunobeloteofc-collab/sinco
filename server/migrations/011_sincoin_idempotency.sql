CREATE UNIQUE INDEX IF NOT EXISTS sincoin_ledger_activity_once_idx
  ON sincoin_ledger(user_id,reason,reference_id)
  WHERE reference_id IS NOT NULL;
