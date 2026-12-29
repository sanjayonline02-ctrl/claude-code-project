// Pul chori: Amiyawar, Rohtas (Bihar), abril de 2022
#include "historia.hpp"
#include "plano.hpp"
#include "som.hpp"
Historia historia() {
  elenco_();
  return {.nq = NQ, .clipes = cenas(), .emendas = trocas(), .som = audio::som};
}
