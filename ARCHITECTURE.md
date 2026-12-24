# Architecture

The browser holds the paper book and a 12-hour session flag. Server functions load public candles, save the paper book for the signed-in user, and refuse live orders.

There is one database, one auth stack, and one desk store. Production tables in migration `0003` do not replace the paper book in `gods_cloud`.

A cloud worker is not running. See CLOUD_OPERATIONS.md.
