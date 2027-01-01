// O casamento real de Roshanara, a cadela do nawab de Junagadh. Em bhojpuri, gente e bichos de blocos 3D.
#include "plano.hpp"
#include "som.hpp"
Historia historia() {
  elenco_r(); ativa_blocos();
  return {.nq = NQ, .clipes = cenas(), .emendas = trocas(), .som = audio::som};
}
