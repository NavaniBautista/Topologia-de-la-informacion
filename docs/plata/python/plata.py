import numpy as np

def kelly(q, paga):  # cuánto poner en cada resultado y cuánto guardar
    guarda, dentro = 1.0, []
    for i in np.argsort(-q * paga):  # del que más conviene al que menos
        if q[i] * paga[i] <= guarda + 1e-12:
            break
        dentro.append(i)
        libre = 1 - (1 / paga[dentro]).sum()
        guarda = (1 - q[dentro].sum()) / libre if libre > 1e-9 else 0.0
    f = np.zeros(len(q))
    f[dentro] = q[dentro] - guarda / paga[dentro]
    return f, guarda

azar = np.random.default_rng(1948)
verdad, precio = np.array([.60, .20, .20]), np.array([.50, .25, .25])

# 1. Con 5 % de comisión, ¿cuánto se apuesta?
f, guarda = kelly(verdad, .95 / precio)
print('apuesta', f.round(3), 'y guarda', round(guarda, 3))

# 2. Sin comisión, las duplicaciones por jugada son la distancia entre la verdad y el precio.
f, guarda = kelly(verdad, 1 / precio)
sale = azar.choice(3, 2_000_000, p=verdad)
print(np.log2(guarda + f / precio)[sale].mean(), 'contra', (verdad * np.log2(verdad / precio)).sum())

# 3. La tarifa que no regala dinero. Solo se le pide que las dos rutas cuesten lo mismo.
N = 200
def cuesta(t, w=1):  # w veces el precio de una moneda cargada en t
    k, fila = min(int(N * t), N - 1), np.zeros(N + 1)
    fila[k], fila[k + 1] = w * (k + 1 - N * t), w * (N * t - k)
    return fila
rutas = [cuesta(x) + cuesta(y / (1 - x), 1 - x) - cuesta(y) - cuesta(x / (1 - y), 1 - y)
         for x, y, _ in azar.dirichlet([1, 1, 1], 9000)]
fijos = [99 * cuesta(0), 99 * cuesta(1), 99 * cuesta(.5)]  # si ya sabes, $0. Una moneda pareja, $1.
tarifa = np.linalg.lstsq(np.array(rutas + fijos), np.r_[np.zeros(9002), 99], rcond=None)[0]
t = np.linspace(0, 1, N + 1)[1:-1]
print('se aparta de la entropía', np.abs(tarifa[1:-1] + t * np.log2(t) + (1 - t) * np.log2(1 - t)).max())
