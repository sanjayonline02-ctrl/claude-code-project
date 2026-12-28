// Rio 1904: chuhe khareedne wali sarkar
#include "historia.hpp"
#include "plano.hpp"
#include "som.hpp"
Historia historia() {
  EL()["corneteiro"] = Personagem(personagem("verm")).usa("palheta");
  return {.nq = NQ, .clipes = cenas(), .emendas = trocas(), .som = audio::som};
}
