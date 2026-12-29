// Vintage Attitude: animacao sobre o audio que o usuario enviou
#include "historia.hpp"
#include "plano.hpp"
Historia historia() {
  elenco_v();
  return {.nq = NV, .clipes = cenas_v(), .emendas = trocas_v()};
}
