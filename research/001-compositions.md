# Research 001 — Combinatorial growth

Status: mathematical derivation; known recurrence, originality not claimed.

Count ordered compositions of integer n using parts 2 and 3. Set C(0)=1 and C(n)=0 for negative n. Partition by final part: C(n)=C(n-2)+C(n-3). The generating function is 1/(1-z²-z³). Its positive dominant pole is 1/ψ, since ψ³=ψ+1. The other characteristic roots are complex conjugates of modulus ψ^(-1/2), by the product of roots. Thus C(n+1)/C(n) tends to ψ. The equivalent three-state transition matrix [[0,1,1],[1,0,0],[0,1,0]] has characteristic polynomial x³-x-1.

This mechanism requires discrete lengths 2 and 3, not an assumed numerical value of ψ. It does not establish that physical systems prefer those lengths. Controls: parts 1 and 2 give the golden ratio; parts 1 and 3 give the positive root of x³-x²-1. Empirical application requires independently justified allowed lengths.
