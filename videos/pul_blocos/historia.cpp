// Pul chori com gente de blocos: mesma camera, mesmos gestos, mesmos cenarios e mesmo som de ../pul
#include "historia.hpp"
#include "blocos.hpp"
#include "plano.hpp"
#include "som.hpp"
Historia historia() {
  elenco_(); ativa_blocos();
  return {.nq = NQ, .clipes = cenas(), .emendas = trocas(), .som = audio::som};
}
