# The format: "Kya karoge?" shorts

One everyday emergency, two choices, and the natural choice is the dangerous one. The viewer decides in second 1 and stays to find out if they were right.

## Story skeleton (30 s; the 45 s version stretches beats 3 and 6)
| Beat | Time | Job | Demo "Doorbell" |
|---|---|---|---|
| 1 Hook | 0-2 s | Threat + victim in ONE frame, title with the question | Cut-away: boy, door, man with a parcel |
| 2 You | 2-4 s | "You are alone", hand already moving toward the wrong choice | Akele ho. Darwaza khologe? |
| 3 A believable excuse | 4-11 s | The threat sounds normal; one detail doesn't fit | Courier, at 1 am? |
| 4 Second push | 11-14 s | A softer request, meter goes to 0 | Ek glass paani |
| 5 Twist | 14-19 s | Something the hero can't see but the viewer can | Finger on the peephole, two more men |
| 6 Right choice | 19-25 s | The rule in 2-3 orders, acted out | Mat kholo, "Papa!", 112 |
| 7 Payoff | 25-27 s | One line that proves the danger was real | The parcel was empty |
| 8 End card | 27-30 s | Question + LIKE / SHARE / SUBSCRIBE; the opening sound again so it loops | The bell rings |

## Script
- 80-95 words for 27 s after tightening. Second person ("aap"). Short spoken Hindi.
- First sentence: exact time + event. Third sentence: the question.
- At least two lines spoken by a character. Fear, then one everyday or darkly funny line.
- **Every safety rule needs an official source** (police, NDMA, PIB, hospital). Put it in the description. If you can't find one, drop the rule. Never show how to commit the crime, no gore, no weapon in use.
- Say "kahani kalpanik hai" in the description. Own story, own characters, own words: never another channel's plot, family, names or logo.

## Screen furniture (1080x1920, all in `hud.js`)
| Item | Rule |
|---|---|
| Safe area | x 70-910, y 340-1400. The app's buttons cover the rest |
| Title | From frame 0. Two white lines + one yellow question, 104 px, black outline. Gone by about 1.8 s |
| Sticker | Top left, from the moment the title goes. Both choices. Wrong one is struck out in red on the word that decides it, right one turns green |
| Meter | Top right. A number that falls (metres, feet, seconds, battery). 5-6 steps, red near zero, gone after the twist |
| Share strip | Under the sticker, last third. Names ONE kind of person: "USKO BHEJO JO ..." |
| Captions | y about 1330, 62 px, words appear as they are spoken, live word yellow, `Speaker: "..."` for dialogue. Roman Hindi |

## Picture
- 3D toon people, ink outlines, eyes about a quarter of the face height. Hero in the one warm colour of a blue night.
- Two light worlds: cold blue = safe but alone, sick yellow = the threat. Keep them on opposite sides of one object (door, windscreen, gate).
- A new shot every 1-2.5 s; camera always creeping. In close-ups the head sits between y 550 and 1300, clear of the sticker.
- Show the threat's own point of view once (peephole, mirror, CCTV): it is the most replayable shot.
- Hide one thing in frame 1 for the second viewing (demo: a third man far down the corridor).

## Sound
- One narrator voice, few pauses. Lines from behind a door or phone are filtered (`muffle`).
- One effect per visible event at 30 % of the voice. Full silence for half a second at the twist, then the hit.
- Music about 15 dB under the voice, faster after the right choice. Master -14 LUFS.

## Titles and topics
`Raat [time], [situation]: [verb-oge]?` · `[A]oge Ya [B]oge? [what is at stake]`

Fresh ideas not on the reference channel's list (check again before using):
1. Raat 2 Baje, Cab Galat Raste Pe: Chup Baithoge?
2. ATM Mein Koi Peeche Khada Hai: PIN Daaloge?
3. "Beta Accident Ho Gaya" Wala Call: Paise Bhejoge?
4. Hotel Room Ka Darwaza Khatka: Khologe Ya Reception Ko Call?
5. Train Mein Anjaan Ne Chai Di: Piyoge?
6. Mela Mein Bachcha Kho Gaya: Dhoondhoge Ya Rukoge?
7. Baarish Mein Khamba Gira, Taar Paani Mein: Utroge?
