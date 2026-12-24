# MBMap format version 1 (deprecated)

This branch keeps only the files of version 1 of the format, in [`legacy/v1/`](legacy/v1/). The library, the current specification and the tools, including the converter from version 1, are on [`main`](https://github.com/nobrega8/mbmap-library/tree/main).

To test version 1 with the tools of `main`, from a checkout of `main`:

```sh
git restore --source=origin/legacy -- legacy
python tools/validate/run_tests.py
python tools/migrate/test_migrate.py
```
