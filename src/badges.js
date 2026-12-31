var eA = I(wB());
// Selos desenhados pelo próprio Nazareno (gerados no Gemini a pedido dele).
const defaultBadges = {"brilliant": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJCcmlsaGFudGUgKCEhKSAtIEJyaWxsaWFudCI+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2NS41IiByPSI1OCIgZmlsbD0iIzFBOUU4NCIvPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjIiIHI9IjU4IiBmaWxsPSIjMjZDMkEzIi8+CiAgPGcgZmlsbD0iIzAwMDAwMCIgZmlsbC1vcGFjaXR5PSIwLjE4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAyLjUpIj4KICAgIDxwYXRoIGQ9Ik0gMzguNjIgMjYuNDggTCA1Ni4zOCAyNi40OCBMIDUzLjc0IDc0LjQ4IEwgNDEuMjYgNzQuNDggWiIvPgogICAgPHJlY3QgeD0iNDAuNTQiIHk9IjgyLjY0IiB3aWR0aD0iMTMuOTIiIGhlaWdodD0iMTMuOTIiIHJ4PSIxLjE1Ii8+CiAgICA8cGF0aCBkPSJNIDcxLjYyIDI2LjQ4IEwgODkuMzggMjYuNDggTCA4Ni43NCA3NC40OCBMIDc0LjI2IDc0LjQ4IFoiLz4KICAgIDxyZWN0IHg9IjczLjU0IiB5PSI4Mi42NCIgd2lkdGg9IjEzLjkyIiBoZWlnaHQ9IjEzLjkyIiByeD0iMS4xNSIvPgogIDwvZz4KICA8ZyBmaWxsPSIjRkZGRkZGIj4KICAgIDxwYXRoIGQ9Ik0gMzguNjIgMjYuNDggTCA1Ni4zOCAyNi40OCBMIDUzLjc0IDc0LjQ4IEwgNDEuMjYgNzQuNDggWiIvPgogICAgPHJlY3QgeD0iNDAuNTQiIHk9IjgyLjY0IiB3aWR0aD0iMTMuOTIiIGhlaWdodD0iMTMuOTIiIHJ4PSIxLjE1Ii8+CiAgICA8cGF0aCBkPSJNIDcxLjYyIDI2LjQ4IEwgODkuMzggMjYuNDggTCA4Ni43NCA3NC40OCBMIDc0LjI2IDc0LjQ4IFoiLz4KICAgIDxyZWN0IHg9IjczLjU0IiB5PSI4Mi42NCIgd2lkdGg9IjEzLjkyIiBoZWlnaHQ9IjEzLjkyIiByeD0iMS4xNSIvPgogIDwvZz4KPC9zdmc+Cg==", "great": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJHcmFuZGUgTGFuY2UgKCEpIC0gR3JlYXQgTW92ZSI+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2NS41IiByPSI1OCIgZmlsbD0iIzQ0NkQ4RiIvPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjIiIHI9IjU4IiBmaWxsPSIjNUM4QkIwIi8+CiAgPGcgZmlsbD0iIzAwMDAwMCIgZmlsbC1vcGFjaXR5PSIwLjE4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAyLjUpIj4KICAgIDxwYXRoIGQ9Ik0gNTMuNzAgMjMuODkgTCA3NC4zMCAyMy44OSBMIDcxLjIxIDc1LjM5IEwgNTYuNzkgNzUuMzkgWiIvPgogICAgPHJlY3QgeD0iNTYuMDIiIHk9Ijg0LjE0IiB3aWR0aD0iMTUuOTYiIGhlaWdodD0iMTUuOTYiIHJ4PSIxLjI0Ii8+CiAgPC9nPgogIDxnIGZpbGw9IiNGRkZGRkYiPgogICAgPHBhdGggZD0iTSA1My43MCAyMy44OSBMIDc0LjMwIDIzLjg5IEwgNzEuMjEgNzUuMzkgTCA1Ni43OSA3NS4zOSBaIi8+CiAgICA8cmVjdCB4PSI1Ni4wMiIgeT0iODQuMTQiIHdpZHRoPSIxNS45NiIgaGVpZ2h0PSIxNS45NiIgcng9IjEuMjQiLz4KICA8L2c+Cjwvc3ZnPgo=", "best": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJNZWxob3IgTGFuY2UgKOKYhSkgLSBCZXN0IE1vdmUiPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjUuNSIgcj0iNTgiIGZpbGw9IiM3ODlCMzUiLz4KICA8Y2lyY2xlIGN4PSI2NCIgY3k9IjYyIiByPSI1OCIgZmlsbD0iIzk2QkM0QiIvPgogIDxnIGZpbGw9IiMwMDAwMDAiIGZpbGwtb3BhY2l0eT0iMC4xOCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMCwgMi41KSI+CiAgICA8cGF0aCBkPSJNIDYyLjQ1IDI2LjU0IFEgNjQuMDAgMjMuMDAgNjUuNTUgMjYuNTQgTCA3NC4xNyA0Ni4yNyBRIDc1LjA1IDQ4LjI5IDc3LjI1IDQ4LjUxIEwgOTguNjcgNTAuNjEgUSAxMDIuNTIgNTAuOTggOTkuNjMgNTMuNTUgTCA4My41MyA2Ny44NCBRIDgxLjg4IDY5LjMxIDgyLjM1IDcxLjQ3IEwgODYuOTggOTIuNDkgUSA4Ny44MSA5Ni4yNyA4NC40NyA5NC4zMSBMIDY1LjkwIDgzLjQyIFEgNjQuMDAgODIuMzAgNjIuMTAgODMuNDIgTCA0My41MyA5NC4zMSBRIDQwLjE5IDk2LjI3IDQxLjAyIDkyLjQ5IEwgNDUuNjUgNzEuNDcgUSA0Ni4xMiA2OS4zMSA0NC40NyA2Ny44NCBMIDI4LjM3IDUzLjU1IFEgMjUuNDggNTAuOTggMjkuMzMgNTAuNjEgTCA1MC43NSA0OC41MSBRIDUyLjk1IDQ4LjI5IDUzLjgzIDQ2LjI3IFoiLz4KICA8L2c+CiAgPGcgZmlsbD0iI0ZGRkZGRiI+CiAgICA8cGF0aCBkPSJNIDYyLjQ1IDI2LjU0IFEgNjQuMDAgMjMuMDAgNjUuNTUgMjYuNTQgTCA3NC4xNyA0Ni4yNyBRIDc1LjA1IDQ4LjI5IDc3LjI1IDQ4LjUxIEwgOTguNjcgNTAuNjEgUSAxMDIuNTIgNTAuOTggOTkuNjMgNTMuNTUgTCA4My41MyA2Ny44NCBRIDgxLjg4IDY5LjMxIDgyLjM1IDcxLjQ3IEwgODYuOTggOTIuNDkgUSA4Ny44MSA5Ni4yNyA4NC40NyA5NC4zMSBMIDY1LjkwIDgzLjQyIFEgNjQuMDAgODIuMzAgNjIuMTAgODMuNDIgTCA0My41MyA5NC4zMSBRIDQwLjE5IDk2LjI3IDQxLjAyIDkyLjQ5IEwgNDUuNjUgNzEuNDcgUSA0Ni4xMiA2OS4zMSA0NC40NyA2Ny44NCBMIDI4LjM3IDUzLjU1IFEgMjUuNDggNTAuOTggMjkuMzMgNTAuNjEgTCA1MC43NSA0OC41MSBRIDUyLjk1IDQ4LjI5IDUzLjgzIDQ2LjI3IFoiLz4KICA8L2c+Cjwvc3ZnPgo=", "excellent": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJFeGNlbGVudGUgKPCfkY0pIC0gRXhjZWxsZW50Ij4KICA8Y2lyY2xlIGN4PSI2NCIgY3k9IjY1LjUiIHI9IjU4IiBmaWxsPSIjNzg5QjM1Ii8+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2MiIgcj0iNTgiIGZpbGw9IiM5NkJDNEIiLz4KICA8ZyBmaWxsPSIjMDAwMDAwIiBmaWxsLW9wYWNpdHk9IjAuMTgiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAsIDIuNSkiPgogICAgPHJlY3QgeD0iMzAiIHk9IjU1IiB3aWR0aD0iMTQuNSIgaGVpZ2h0PSIzNiIgcng9IjMuNSIvPgogICAgPHBhdGggZD0iTSA1MCA1NiBMIDYxLjUgMzQuMCBDIDYzLjIgMjkuOCA2Ni4yIDI3LjIgNjkuOCAyNy44IEMgNzMuOCAyOC41IDc1LjUgMzIuOCA3NC4yIDM4LjUgTCA3MS4yIDUwLjUgTCA4OS41IDUwLjUgQyA5NS4wIDUwLjUgOTguMiA1NC40IDk3LjIgNTkuOCBMIDkyLjYgODMuMiBDIDkxLjUgODguNCA4Ny42IDkxLjAgODIuMCA5MS4wIEwgNTQuMCA5MS4wIEMgNTEuNiA5MS4wIDUwIDg5LjMgNTAgODYuOCBaIi8+CiAgPC9nPgogIDxnIGZpbGw9IiNGRkZGRkYiPgogICAgPHJlY3QgeD0iMzAiIHk9IjU1IiB3aWR0aD0iMTQuNSIgaGVpZ2h0PSIzNiIgcng9IjMuNSIvPgogICAgPHBhdGggZD0iTSA1MCA1NiBMIDYxLjUgMzQuMCBDIDYzLjIgMjkuOCA2Ni4yIDI3LjIgNjkuOCAyNy44IEMgNzMuOCAyOC41IDc1LjUgMzIuOCA3NC4yIDM4LjUgTCA3MS4yIDUwLjUgTCA4OS41IDUwLjUgQyA5NS4wIDUwLjUgOTguMiA1NC40IDk3LjIgNTkuOCBMIDkyLjYgODMuMiBDIDkxLjUgODguNCA4Ny42IDkxLjAgODIuMCA5MS4wIEwgNTQuMCA5MS4wIEMgNTEuNiA5MS4wIDUwIDg5LjMgNTAgODYuOCBaIi8+CiAgPC9nPgo8L3N2Zz4K", "good": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJCb20gKOKckykgLSBHb29kIj4KICA8Y2lyY2xlIGN4PSI2NCIgY3k9IjY1LjUiIHI9IjU4IiBmaWxsPSIjN0E5NDZGIi8+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2MiIgcj0iNTgiIGZpbGw9IiM5NkFGOEIiLz4KICA8ZyBmaWxsPSIjMDAwMDAwIiBmaWxsLW9wYWNpdHk9IjAuMTgiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDAsIDIuNSkiPgogICAgPHBhdGggZD0iTSAtMzQuMCAxLjUgTCAtMjMuNSAtOS4wIEwgLTguMCA2LjUgTCAyNC4wIC0yNS41IEwgMzQuNSAtMTUuMCBMIC04LjAgMjcuNSBaIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2NCwgNjIpIHNjYWxlKDAuOTYwKSIvPgogIDwvZz4KICA8ZyBmaWxsPSIjRkZGRkZGIj4KICAgIDxwYXRoIGQ9Ik0gLTM0LjAgMS41IEwgLTIzLjUgLTkuMCBMIC04LjAgNi41IEwgMjQuMCAtMjUuNSBMIDM0LjUgLTE1LjAgTCAtOC4wIDI3LjUgWiIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNjQsIDYyKSBzY2FsZSgwLjk2MCkiLz4KICA8L2c+Cjwvc3ZnPgo=", "book": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJMaXZybyAvIFRlb3JpYSAtIEJvb2sgTW92ZSI+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2NS41IiByPSI1OCIgZmlsbD0iIzhBNkQ0RSIvPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjIiIHI9IjU4IiBmaWxsPSIjQTg4ODY1Ii8+CiAgPGcgZmlsbD0iIzAwMDAwMCIgZmlsbC1vcGFjaXR5PSIwLjE4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAyLjUpIj4KICAgIDxwYXRoIGQ9Ik0gMjcgMzYuNSBDIDM4IDM1LjAgNTEuNSAzNy41IDYwLjUgNDMuMCBMIDYwLjUgOTAuNSBDIDUxLjUgODUuMiAzOCA4My4wIDI3IDg0LjUgWiIvPgogICAgPHBhdGggZD0iTSAxMDEgMzYuNSBDIDkwIDM1LjAgNzYuNSAzNy41IDY3LjUgNDMuMCBMIDY3LjUgOTAuNSBDIDc2LjUgODUuMiA5MCA4My4wIDEwMSA4NC41IFoiLz4KICA8L2c+CiAgPGcgZmlsbD0iI0ZGRkZGRiI+CiAgICA8cGF0aCBkPSJNIDI3IDM2LjUgQyAzOCAzNS4wIDUxLjUgMzcuNSA2MC41IDQzLjAgTCA2MC41IDkwLjUgQyA1MS41IDg1LjIgMzggODMuMCAyNyA4NC41IFoiLz4KICAgIDxwYXRoIGQ9Ik0gMTAxIDM2LjUgQyA5MCAzNS4wIDc2LjUgMzcuNSA2Ny41IDQzLjAgTCA2Ny41IDkwLjUgQyA3Ni41IDg1LjIgOTAgODMuMCAxMDEgODQuNSBaIi8+CiAgPC9nPgo8L3N2Zz4K", "tricky": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJBcmRpbG9zbyAvIFRyaWNreSAoIT8pIC0gVHJpY2t5IE1vdmUiPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjUuNSIgcj0iNTgiIGZpbGw9IiM3QjQ5QTMiLz4KICA8Y2lyY2xlIGN4PSI2NCIgY3k9IjYyIiByPSI1OCIgZmlsbD0iIzlCNjRDNyIvPgogIDxnIGZpbGw9IiMwMDAwMDAiIGZpbGwtb3BhY2l0eT0iMC4xOCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMCwgMi41KSI+CiAgICA8cGF0aCBkPSJNIDM0LjgwIDI5LjQ0IEwgNTAuMjAgMjkuNDQgTCA0OC4wMCA3My40NCBMIDM3LjAwIDczLjQ0IFoiLz4KICAgIDxyZWN0IHg9IjM2LjM0IiB5PSI4MC45MiIgd2lkdGg9IjEyLjMyIiBoZWlnaHQ9IjEyLjMyIiByeD0iMS4wNiIvPgogICAgPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNzguNTAsIDYyLjAwKSBzY2FsZSgwLjg4MCkiPgogICAgICA8cGF0aCBkPSJNIC0yMi41IC0xNC41IEMgLTIyLjUgLTI4LjUsIC0xMy4wIC0zNy41LCAxLjUgLTM3LjUgQyAxNS41IC0zNy41LCAyNS4wIC0yOS4wLCAyNS4wIC0xNi4wIEMgMjUuMCAtNi4wLCAxOS41IC0wLjUsIDEyLjAgNC4yIEMgNy44IDYuOCwgNi44IDguOCwgNi44IDE0LjAgTCAtNy4yIDE0LjAgQyAtNy4yIDUuMiwgLTUuMiAwLjIsIDEuOCAtNC40IEMgNy41IC04LjAsIDEwLjIgLTEwLjYsIDEwLjIgLTE1LjYgQyAxMC4yIC0yMS4wLCA2LjYgLTI0LjQsIDEuMCAtMjQuNCBDIC01LjAgLTI0LjQsIC04LjggLTIwLjUsIC05LjIgLTE0LjUgWiIvPgogICAgICA8cmVjdCB4PSItNy41IiB5PSIyMS41IiB3aWR0aD0iMTUiIGhlaWdodD0iMTUiIHJ4PSIxLjIiLz4KICAgIDwvZz4KICA8L2c+CiAgPGcgZmlsbD0iI0ZGRkZGRiI+CiAgICA8cGF0aCBkPSJNIDM0LjgwIDI5LjQ0IEwgNTAuMjAgMjkuNDQgTCA0OC4wMCA3My40NCBMIDM3LjAwIDczLjQ0IFoiLz4KICAgIDxyZWN0IHg9IjM2LjM0IiB5PSI4MC45MiIgd2lkdGg9IjEyLjMyIiBoZWlnaHQ9IjEyLjMyIiByeD0iMS4wNiIvPgogICAgPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNzguNTAsIDYyLjAwKSBzY2FsZSgwLjg4MCkiPgogICAgICA8cGF0aCBkPSJNIC0yMi41IC0xNC41IEMgLTIyLjUgLTI4LjUsIC0xMy4wIC0zNy41LCAxLjUgLTM3LjUgQyAxNS41IC0zNy41LCAyNS4wIC0yOS4wLCAyNS4wIC0xNi4wIEMgMjUuMCAtNi4wLCAxOS41IC0wLjUsIDEyLjAgNC4yIEMgNy44IDYuOCwgNi44IDguOCwgNi44IDE0LjAgTCAtNy4yIDE0LjAgQyAtNy4yIDUuMiwgLTUuMiAwLjIsIDEuOCAtNC40IEMgNy41IC04LjAsIDEwLjIgLTEwLjYsIDEwLjIgLTE1LjYgQyAxMC4yIC0yMS4wLCA2LjYgLTI0LjQsIDEuMCAtMjQuNCBDIC01LjAgLTI0LjQsIC04LjggLTIwLjUsIC05LjIgLTE0LjUgWiIvPgogICAgICA8cmVjdCB4PSItNy41IiB5PSIyMS41IiB3aWR0aD0iMTUiIGhlaWdodD0iMTUiIHJ4PSIxLjIiLz4KICAgIDwvZz4KICA8L2c+Cjwvc3ZnPgo=", "inaccuracy": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJJbXByZWNpc8OjbyAoPyEpIC0gSW5hY2N1cmFjeSI+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2NS41IiByPSI1OCIgZmlsbD0iI0Q0QTMxQiIvPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjIiIHI9IjU4IiBmaWxsPSIjRjdDNjMxIi8+CiAgPGcgZmlsbD0iIzAwMDAwMCIgZmlsbC1vcGFjaXR5PSIwLjE4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAyLjUpIj4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ5LjUwLCA2Mi4wMCkgc2NhbGUoMC44ODApIj4KICAgICAgPHBhdGggZD0iTSAtMjIuNSAtMTQuNSBDIC0yMi41IC0yOC41LCAtMTMuMCAtMzcuNSwgMS41IC0zNy41IEMgMTUuNSAtMzcuNSwgMjUuMCAtMjkuMCwgMjUuMCAtMTYuMCBDIDI1LjAgLTYuMCwgMTkuNSAtMC41LCAxMi4wIDQuMiBDIDcuOCA2LjgsIDYuOCA4LjgsIDYuOCAxNC4wIEwgLTcuMiAxNC4wIEMgLTcuMiA1LjIsIC01LjIgMC4yLCAxLjggLTQuNCBDIDcuNSAtOC4wLCAxMC4yIC0xMC42LCAxMC4yIC0xNS42IEMgMTAuMiAtMjEuMCwgNi42IC0yNC40LCAxLjAgLTI0LjQgQyAtNS4wIC0yNC40LCAtOC44IC0yMC41LCAtOS4yIC0xNC41IFoiLz4KICAgICAgPHJlY3QgeD0iLTcuNSIgeT0iMjEuNSIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiByeD0iMS4yIi8+CiAgICA8L2c+CiAgICA8cGF0aCBkPSJNIDc3LjgwIDI5LjQ0IEwgOTMuMjAgMjkuNDQgTCA5MS4wMCA3My40NCBMIDgwLjAwIDczLjQ0IFoiLz4KICAgIDxyZWN0IHg9Ijc5LjM0IiB5PSI4MC45MiIgd2lkdGg9IjEyLjMyIiBoZWlnaHQ9IjEyLjMyIiByeD0iMS4wNiIvPgogIDwvZz4KICA8ZyBmaWxsPSIjRkZGRkZGIj4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ5LjUwLCA2Mi4wMCkgc2NhbGUoMC44ODApIj4KICAgICAgPHBhdGggZD0iTSAtMjIuNSAtMTQuNSBDIC0yMi41IC0yOC41LCAtMTMuMCAtMzcuNSwgMS41IC0zNy41IEMgMTUuNSAtMzcuNSwgMjUuMCAtMjkuMCwgMjUuMCAtMTYuMCBDIDI1LjAgLTYuMCwgMTkuNSAtMC41LCAxMi4wIDQuMiBDIDcuOCA2LjgsIDYuOCA4LjgsIDYuOCAxNC4wIEwgLTcuMiAxNC4wIEMgLTcuMiA1LjIsIC01LjIgMC4yLCAxLjggLTQuNCBDIDcuNSAtOC4wLCAxMC4yIC0xMC42LCAxMC4yIC0xNS42IEMgMTAuMiAtMjEuMCwgNi42IC0yNC40LCAxLjAgLTI0LjQgQyAtNS4wIC0yNC40LCAtOC44IC0yMC41LCAtOS4yIC0xNC41IFoiLz4KICAgICAgPHJlY3QgeD0iLTcuNSIgeT0iMjEuNSIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiByeD0iMS4yIi8+CiAgICA8L2c+CiAgICA8cGF0aCBkPSJNIDc3LjgwIDI5LjQ0IEwgOTMuMjAgMjkuNDQgTCA5MS4wMCA3My40NCBMIDgwLjAwIDczLjQ0IFoiLz4KICAgIDxyZWN0IHg9Ijc5LjM0IiB5PSI4MC45MiIgd2lkdGg9IjEyLjMyIiBoZWlnaHQ9IjEyLjMyIiByeD0iMS4wNiIvPgogIDwvZz4KPC9zdmc+Cg==", "mistake": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJFcnJvICg/KSAtIE1pc3Rha2UiPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjUuNSIgcj0iNTgiIGZpbGw9IiNDMjc0MTkiLz4KICA8Y2lyY2xlIGN4PSI2NCIgY3k9IjYyIiByPSI1OCIgZmlsbD0iI0U2OTEyQyIvPgogIDxnIGZpbGw9IiMwMDAwMDAiIGZpbGwtb3BhY2l0eT0iMC4xOCIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoMCwgMi41KSI+CiAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg2NC4wMCwgNjIuMDApIHNjYWxlKDEuMDIwKSI+CiAgICAgIDxwYXRoIGQ9Ik0gLTIyLjUgLTE0LjUgQyAtMjIuNSAtMjguNSwgLTEzLjAgLTM3LjUsIDEuNSAtMzcuNSBDIDE1LjUgLTM3LjUsIDI1LjAgLTI5LjAsIDI1LjAgLTE2LjAgQyAyNS4wIC02LjAsIDE5LjUgLTAuNSwgMTIuMCA0LjIgQyA3LjggNi44LCA2LjggOC44LCA2LjggMTQuMCBMIC03LjIgMTQuMCBDIC03LjIgNS4yLCAtNS4yIDAuMiwgMS44IC00LjQgQyA3LjUgLTguMCwgMTAuMiAtMTAuNiwgMTAuMiAtMTUuNiBDIDEwLjIgLTIxLjAsIDYuNiAtMjQuNCwgMS4wIC0yNC40IEMgLTUuMCAtMjQuNCwgLTguOCAtMjAuNSwgLTkuMiAtMTQuNSBaIi8+CiAgICAgIDxyZWN0IHg9Ii03LjUiIHk9IjIxLjUiIHdpZHRoPSIxNSIgaGVpZ2h0PSIxNSIgcng9IjEuMiIvPgogICAgPC9nPgogIDwvZz4KICA8ZyBmaWxsPSIjRkZGRkZGIj4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDY0LjAwLCA2Mi4wMCkgc2NhbGUoMS4wMjApIj4KICAgICAgPHBhdGggZD0iTSAtMjIuNSAtMTQuNSBDIC0yMi41IC0yOC41LCAtMTMuMCAtMzcuNSwgMS41IC0zNy41IEMgMTUuNSAtMzcuNSwgMjUuMCAtMjkuMCwgMjUuMCAtMTYuMCBDIDI1LjAgLTYuMCwgMTkuNSAtMC41LCAxMi4wIDQuMiBDIDcuOCA2LjgsIDYuOCA4LjgsIDYuOCAxNC4wIEwgLTcuMiAxNC4wIEMgLTcuMiA1LjIsIC01LjIgMC4yLCAxLjggLTQuNCBDIDcuNSAtOC4wLCAxMC4yIC0xMC42LCAxMC4yIC0xNS42IEMgMTAuMiAtMjEuMCwgNi42IC0yNC40LCAxLjAgLTI0LjQgQyAtNS4wIC0yNC40LCAtOC44IC0yMC41LCAtOS4yIC0xNC41IFoiLz4KICAgICAgPHJlY3QgeD0iLTcuNSIgeT0iMjEuNSIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiByeD0iMS4yIi8+CiAgICA8L2c+CiAgPC9nPgo8L3N2Zz4K", "miss": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJDaGFuY2UgUGVyZGlkYSAow5cpIC0gTWlzcyI+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2NS41IiByPSI1OCIgZmlsbD0iI0RCNTg0QiIvPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjIiIHI9IjU4IiBmaWxsPSIjRkY3NzY5Ii8+CiAgPGcgZmlsbD0iIzAwMDAwMCIgZmlsbC1vcGFjaXR5PSIwLjE4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAyLjUpIj4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDY0LCA2MikiPgogICAgICA8cmVjdCB4PSItMzcuNDgiIHk9Ii03LjI1IiB3aWR0aD0iNzQuOTUiIGhlaWdodD0iMTQuNTAiIHJ4PSIyLjIwIiB0cmFuc2Zvcm09InJvdGF0ZSg0NSkiLz4KICAgICAgPHJlY3QgeD0iLTM3LjQ4IiB5PSItNy4yNSIgd2lkdGg9Ijc0Ljk1IiBoZWlnaHQ9IjE0LjUwIiByeD0iMi4yMCIgdHJhbnNmb3JtPSJyb3RhdGUoLTQ1KSIvPgogICAgPC9nPgogIDwvZz4KICA8ZyBmaWxsPSIjRkZGRkZGIj4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDY0LCA2MikiPgogICAgICA8cmVjdCB4PSItMzcuNDgiIHk9Ii03LjI1IiB3aWR0aD0iNzQuOTUiIGhlaWdodD0iMTQuNTAiIHJ4PSIyLjIwIiB0cmFuc2Zvcm09InJvdGF0ZSg0NSkiLz4KICAgICAgPHJlY3QgeD0iLTM3LjQ4IiB5PSItNy4yNSIgd2lkdGg9Ijc0Ljk1IiBoZWlnaHQ9IjE0LjUwIiByeD0iMi4yMCIgdHJhbnNmb3JtPSJyb3RhdGUoLTQ1KSIvPgogICAgPC9nPgogIDwvZz4KPC9zdmc+Cg==", "blunder": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4IiB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcm9sZT0iaW1nIiBhcmlhLWxhYmVsPSJHYWZlIC8gQ2FwaXZhcmFkYSAoPz8pIC0gQmx1bmRlciI+CiAgPGNpcmNsZSBjeD0iNjQiIGN5PSI2NS41IiByPSI1OCIgZmlsbD0iI0ExMjMyMCIvPgogIDxjaXJjbGUgY3g9IjY0IiBjeT0iNjIiIHI9IjU4IiBmaWxsPSIjQ0EzNDMxIi8+CiAgPGcgZmlsbD0iIzAwMDAwMCIgZmlsbC1vcGFjaXR5PSIwLjE4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAyLjUpIj4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDQ0LjUwLCA2Mi41MCkgcm90YXRlKC0xMC4wMCkgc2NhbGUoMC44NDApIj4KICAgICAgPHBhdGggZD0iTSAtMjIuNSAtMTQuNSBDIC0yMi41IC0yOC41LCAtMTMuMCAtMzcuNSwgMS41IC0zNy41IEMgMTUuNSAtMzcuNSwgMjUuMCAtMjkuMCwgMjUuMCAtMTYuMCBDIDI1LjAgLTYuMCwgMTkuNSAtMC41LCAxMi4wIDQuMiBDIDcuOCA2LjgsIDYuOCA4LjgsIDYuOCAxNC4wIEwgLTcuMiAxNC4wIEMgLTcuMiA1LjIsIC01LjIgMC4yLCAxLjggLTQuNCBDIDcuNSAtOC4wLCAxMC4yIC0xMC42LCAxMC4yIC0xNS42IEMgMTAuMiAtMjEuMCwgNi42IC0yNC40LCAxLjAgLTI0LjQgQyAtNS4wIC0yNC40LCAtOC44IC0yMC41LCAtOS4yIC0xNC41IFoiLz4KICAgICAgPHJlY3QgeD0iLTcuNSIgeT0iMjEuNSIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiByeD0iMS4yIi8+CiAgICA8L2c+CiAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSg4My41MCwgNjIuNTApIHJvdGF0ZSgxMC4wMCkgc2NhbGUoMC44NDApIj4KICAgICAgPHBhdGggZD0iTSAtMjIuNSAtMTQuNSBDIC0yMi41IC0yOC41LCAtMTMuMCAtMzcuNSwgMS41IC0zNy41IEMgMTUuNSAtMzcuNSwgMjUuMCAtMjkuMCwgMjUuMCAtMTYuMCBDIDI1LjAgLTYuMCwgMTkuNSAtMC41LCAxMi4wIDQuMiBDIDcuOCA2LjgsIDYuOCA4LjgsIDYuOCAxNC4wIEwgLTcuMiAxNC4wIEMgLTcuMiA1LjIsIC01LjIgMC4yLCAxLjggLTQuNCBDIDcuNSAtOC4wLCAxMC4yIC0xMC42LCAxMC4yIC0xNS42IEMgMTAuMiAtMjEuMCwgNi42IC0yNC40LCAxLjAgLTI0LjQgQyAtNS4wIC0yNC40LCAtOC44IC0yMC41LCAtOS4yIC0xNC41IFoiLz4KICAgICAgPHJlY3QgeD0iLTcuNSIgeT0iMjEuNSIgd2lkdGg9IjE1IiBoZWlnaHQ9IjE1IiByeD0iMS4yIi8+CiAgICA8L2c+CiAgPC9nPgogIDxnIGZpbGw9IiNGRkZGRkYiPgogICAgPGcgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNDQuNTAsIDYyLjUwKSByb3RhdGUoLTEwLjAwKSBzY2FsZSgwLjg0MCkiPgogICAgICA8cGF0aCBkPSJNIC0yMi41IC0xNC41IEMgLTIyLjUgLTI4LjUsIC0xMy4wIC0zNy41LCAxLjUgLTM3LjUgQyAxNS41IC0zNy41LCAyNS4wIC0yOS4wLCAyNS4wIC0xNi4wIEMgMjUuMCAtNi4wLCAxOS41IC0wLjUsIDEyLjAgNC4yIEMgNy44IDYuOCwgNi44IDguOCwgNi44IDE0LjAgTCAtNy4yIDE0LjAgQyAtNy4yIDUuMiwgLTUuMiAwLjIsIDEuOCAtNC40IEMgNy41IC04LjAsIDEwLjIgLTEwLjYsIDEwLjIgLTE1LjYgQyAxMC4yIC0yMS4wLCA2LjYgLTI0LjQsIDEuMCAtMjQuNCBDIC01LjAgLTI0LjQsIC04LjggLTIwLjUsIC05LjIgLTE0LjUgWiIvPgogICAgICA8cmVjdCB4PSItNy41IiB5PSIyMS41IiB3aWR0aD0iMTUiIGhlaWdodD0iMTUiIHJ4PSIxLjIiLz4KICAgIDwvZz4KICAgIDxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDgzLjUwLCA2Mi41MCkgcm90YXRlKDEwLjAwKSBzY2FsZSgwLjg0MCkiPgogICAgICA8cGF0aCBkPSJNIC0yMi41IC0xNC41IEMgLTIyLjUgLTI4LjUsIC0xMy4wIC0zNy41LCAxLjUgLTM3LjUgQyAxNS41IC0zNy41LCAyNS4wIC0yOS4wLCAyNS4wIC0xNi4wIEMgMjUuMCAtNi4wLCAxOS41IC0wLjUsIDEyLjAgNC4yIEMgNy44IDYuOCwgNi44IDguOCwgNi44IDE0LjAgTCAtNy4yIDE0LjAgQyAtNy4yIDUuMiwgLTUuMiAwLjIsIDEuOCAtNC40IEMgNy41IC04LjAsIDEwLjIgLTEwLjYsIDEwLjIgLTE1LjYgQyAxMC4yIC0yMS4wLCA2LjYgLTI0LjQsIDEuMCAtMjQuNCBDIC01LjAgLTI0LjQsIC04LjggLTIwLjUsIC05LjIgLTE0LjUgWiIvPgogICAgICA8cmVjdCB4PSItNy41IiB5PSIyMS41IiB3aWR0aD0iMTUiIGhlaWdodD0iMTUiIHJ4PSIxLjIiLz4KICAgIDwvZz4KICA8L2c+Cjwvc3ZnPgo="};
let localBadges = null, pendingBadges = null;
function loadBadgePack() {
  if (!pendingBadges) pendingBadges = assetStore("badges").then(pack => {
    if (pack instanceof Map && BC.every(k => typeof pack.get(k) === "string" && pack.get(k).startsWith("data:image/svg+xml;base64,"))) {
      localBadges = Object.fromEntries(pack);
      window.dispatchEvent(new Event("cap-badges"));
    }
  }).catch(() => {});
  return pendingBadges;
}
loadBadgePack();
function MoveBadge({
  category: A,
  className: B
}) {
  let [, setTick] = jb.useState(0);
  jb.useEffect(() => {
    let fn = () => setTick(t => t + 1);
    window.addEventListener("cap-badges", fn);
    return () => window.removeEventListener("cap-badges", fn);
  }, []);
  if (localBadges?.[A] || defaultBadges[A]) return eA.jsx("img", {
    src: localBadges?.[A] ?? defaultBadges[A],
    alt: categories[A].label,
    title: categories[A].label,
    draggable: !1,
    className: B
  });
  let g = categories[A],
    C = {
      brilliant: "!!",
      great: "!",
      tricky: "!?",
      inaccuracy: "?!",
      mistake: "?",
      blunder: "??"
    }[A];
  return eA.jsxs("svg", {
    viewBox: "0 0 24 24",
    className: B,
    role: "img",
    "aria-label": g.label,
    children: [eA.jsx("title", {
      children: g.label
    }), eA.jsx("circle", {
      cx: "12",
      cy: "12",
      r: "11.6",
      fill: g.color,
      stroke: "rgba(255,255,255,.85)",
      strokeWidth: ".65"
    }), C && eA.jsx("text", {
      x: "12",
      y: "12.6",
      textAnchor: "middle",
      dominantBaseline: "central",
      fill: "#fff",
      fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      fontWeight: 900,
      fontSize: C.length > 1 ? 14.5 : 17.5,
      letterSpacing: "-0.7",
      children: C
    }), A === "best" && eA.jsx("polygon", {
      fill: "#fff",
      points: "12 4.4 14.3 9.3 19.6 9.9 15.6 13.4 16.8 18.6 12 15.8 7.2 18.6 8.4 13.4 4.4 9.9 9.7 9.3"
    }), A === "excellent" && eA.jsxs("g", {
      fill: "#fff",
      children: [eA.jsx("rect", {
        x: "4.4",
        y: "11.2",
        width: "3.5",
        height: "8.1",
        rx: "0.7"
      }), eA.jsx("path", {
        d: "M9.5 19.3v-7.2c1.5-.4 2.6-1.6 3.2-3.2.3-.9.6-2.2 1.1-3 .3-.5 1-.6 1.4-.1.7.8.6 2 .2 3.2-.2.6-.4 1.2-.6 1.8h4.4c.8 0 1.4.7 1.2 1.5l-.9 5.4c-.1.8-.8 1.6-1.7 1.6H9.5z"
      }), eA.jsxs("g", {
        stroke: g.color,
        strokeWidth: "0.65",
        strokeLinecap: "round",
        opacity: "0.55",
        children: [eA.jsx("path", {
          d: "M15.1 13.6h4.5"
        }), eA.jsx("path", {
          d: "M14.9 15.7h4.2"
        })]
      })]
    }), A === "good" && eA.jsx("polyline", {
      points: "6.4 12.6 10.2 16.3 17.6 7.7",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "3",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }), A === "book" && eA.jsxs("g", {
      children: [eA.jsx("path", {
        fill: "#fff",
        d: "M12 7.1C10.4 5.8 8.2 5.2 5.3 5.2v12.5c2.9 0 5.1.6 6.7 1.9 1.6-1.3 3.8-1.9 6.7-1.9V5.2c-2.9 0-5.1.6-6.7 1.9z"
      }), eA.jsx("path", {
        d: "M12 7.1v12.5",
        stroke: g.color,
        strokeWidth: ".65"
      }), eA.jsxs("g", {
        stroke: g.color,
        strokeWidth: "0.8",
        strokeLinecap: "round",
        opacity: "0.65",
        children: [eA.jsx("path", {
          d: "M7 8.6c1.3-.1 2.4.1 3.4.6",
          fill: "none"
        }), eA.jsx("path", {
          d: "M7 11.2c1.3-.1 2.4.1 3.4.6",
          fill: "none"
        }), eA.jsx("path", {
          d: "M17 8.6c-1.3-.1-2.4.1-3.4.6",
          fill: "none"
        }), eA.jsx("path", {
          d: "M17 11.2c-1.3-.1-2.4.1-3.4.6",
          fill: "none"
        })]
      })]
    }), A === "miss" && eA.jsxs("g", {
      fill: "none",
      stroke: "#fff",
      strokeWidth: "2.1",
      strokeLinecap: "round",
      children: [eA.jsx("circle", {
        cx: "12",
        cy: "13",
        r: "6.4"
      }), eA.jsx("path", {
        d: "M12 9.6V13l2.6 1.8"
      }), eA.jsx("path", {
        d: "M9.6 3.4h4.8M12 3.4v3.2"
      })]
    })]
  });
}
function re({
  category: A,
  size: B = 30
}) {
  let g = categories[A];
  return eA.jsx("span", {
    className: "inline-flex shrink-0 items-center justify-center",
    style: {
      width: B,
      height: B,
      filter: "drop-shadow(0 1px 2px rgba(0,0,0,.35))"
    },
    title: g.label,
    children: eA.jsx(MoveBadge, {
      category: A,
      className: "h-full w-full"
    })
  });
}
function pC({
  text: A,
  compact: B = !1
}) {
  return eA.jsxs("div", {
    className: "coach-in flex items-end gap-2",
    children: [eA.jsx("img", {
      src: Fn,
      alt: "Capivara treinadora",
      draggable: !1,
      className: `${B ? "h-16 w-16" : "h-24 w-24"} shrink-0 rounded-full object-cover shadow-lg ring-2 ring-white/20`
    }), eA.jsxs("div", {
      className: "relative flex-1 rounded-2xl bg-white px-4 py-3 text-[15px] font-medium leading-snug text-neutral-800 shadow-lg",
      children: [eA.jsx("span", {
        className: "absolute -left-2 bottom-5 h-4 w-4 rotate-45 bg-white",
        "aria-hidden": !0
      }), A]
    })]
  }, A);
}
function Ue({
  name: A,
  dark: B,
  src: g,
  size: Q = 64
}) {
  let [C, f] = jb.useState(null),
    w = g !== null && g !== void 0 && C === g,
    e = (A.trim()[0] ?? "?").toUpperCase(),
    D = B ? "ring-black/60" : "ring-[#81b64c]";
  if (g && !w) return eA.jsx("img", {
    src: g,
    alt: `Foto de perfil de ${A}`,
    draggable: !1,
    onError: () => f(g),
    className: `shrink-0 rounded-xl object-cover shadow-lg ring-2 ${D}`,
    style: {
      width: Q,
      height: Q
    }
  });
  return eA.jsx("div", {
    className: `flex shrink-0 items-center justify-center rounded-xl font-black shadow-lg ring-2 ${B ? "bg-neutral-800 text-white" : "bg-neutral-100 text-neutral-700"} ${D}`,
    style: {
      width: Q,
      height: Q,
      fontSize: Math.round(Q * 0.47)
    },
    "aria-hidden": !0,
    children: e
  });
}

// Pacote local de selos: os arquivos ficam só neste navegador (IndexedDB),
// nunca são enviados nem publicados junto com o site.
const badgeFileKeys = [
  ["brilliant", /brilliant|brilhante/], ["tricky", /tricky|traicoeiro|interesting/],
  ["great", /great|excelente/], ["best", /best|melhor/], ["excellent", /excellent|otimo/],
  ["good", /good|bom/], ["book", /book|livro/], ["inaccuracy", /inaccuracy|imprecisao/],
  ["mistake", /mistake|erro/], ["miss", /miss|chance/], ["blunder", /blunder|capivarada/]
];
function matchBadgeFiles(files) {
  const selected = new Map();
  for (const file of files) {
    if (!/\.svg$/i.test(file.name)) continue;
    const name = file.name.toLowerCase();
    if (/classic|coral|missed_win/.test(name)) continue;
    const hit = badgeFileKeys.find(([, re]) => re.test(name));
    if (!hit) continue;
    if (!selected.has(hit[0])) selected.set(hit[0], file);
  }
  const missing = BC.filter(k => !selected.has(k));
  if (missing.length) throw Error("Faltam os selos: " + missing.map(k => categories[k].label).join(", ") + ". Selecione os 11 SVG de classificação juntos.");
  return selected;
}
async function readBadgeFile(file) {
  if (!file.size || file.size > 262144) throw Error("Confira o tamanho de " + file.name + " (máx. 256 KB).");
  const text = await file.text();
  if (!/<svg[\s>]/i.test(text) || /<script|<foreignObject|\son\w+\s*=|href\s*=\s*["'](?!#)/i.test(text))
    throw Error(file.name + " não é um SVG simples e seguro.");
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return "data:image/svg+xml;base64," + btoa(bin);
}
function LocalBadges() {
  let [busy, setBusy] = jb.useState(!0), [status, setStatus] = jb.useState(""), [active, setActive] = jb.useState(!1);
  jb.useEffect(() => { loadBadgePack().then(() => { setBusy(!1); setActive(!!localBadges); }); }, []);
  async function importPack(input) {
    const files = Array.from(input.files);
    input.value = "";
    if (!files.length) return;
    setBusy(!0);
    try {
      const pack = new Map();
      for (const [key, file] of matchBadgeFiles(files)) pack.set(key, await readBadgeFile(file));
      try {
        await assetStore("badges", pack);
        setStatus("Os 11 selos foram verificados e salvos neste navegador.");
      } catch { setStatus("O navegador não conseguiu salvar. Selos disponíveis só nesta sessão."); }
      localBadges = Object.fromEntries(pack);
      setActive(!0);
      window.dispatchEvent(new Event("cap-badges"));
    } catch (error) { setStatus(error.message); }
    finally { setBusy(!1); }
  }
  async function removePack() {
    setBusy(!0);
    try { await assetStore("badges", new Map()); } catch {}
    localBadges = null;
    setActive(!1);
    setStatus("Selos locais removidos; voltaram os selos originais do Capivarovisk.");
    window.dispatchEvent(new Event("cap-badges"));
    setBusy(!1);
  }
  return eA.jsxs("details", {className: "cap-local", open: active || !!status || undefined, children: [
    eA.jsx("summary", {children: "Meus selos de classificação (SVG)" + (active ? " · ativo" : "")}),
    eA.jsx("p", {children: "Selecione os 11 SVG das categorias (brilliant, great, tricky, best, excellent, good, book, inaccuracy, mistake, miss e blunder). Eles ficam salvos só neste navegador e não são publicados com o site."}),
    eA.jsx("input", {type: "file", multiple: !0, accept: ".svg,image/svg+xml", disabled: busy,
      "aria-label": "Importar 11 selos SVG", onChange: event => importPack(event.currentTarget)}),
    eA.jsx("p", {role: "status", children: status}),
    active && eA.jsxs("div", {children: [
      eA.jsx("div", {className: "cap-sound-list", children: BC.map(k => eA.jsx(re, {category: k, size: 30}, k))}),
      eA.jsx("div", {className: "cap-sound-list", children: [
        eA.jsx("button", {type: "button", className: "cap-sound-button", disabled: busy, onClick: removePack, children: "Remover selos locais"})
      ]})
    ]})
  ]});
}
