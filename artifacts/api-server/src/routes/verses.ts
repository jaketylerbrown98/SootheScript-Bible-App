import { Router, type IRouter } from "express";
import { GetVersesByEmotionParams, GetVersesByMultipleEmotionsBody } from "@workspace/api-zod";

const router: IRouter = Router();

const VERSES_BY_EMOTION: Record<string, Array<{ reference: string; text: string; book: string; chapter: number; verse: number }>> = {
  joy: [
    { reference: "Psalm 16:11", text: "Thou wilt shew me the path of life: in thy presence is fulness of joy; at thy right hand there are pleasures for evermore.", book: "Psalms", chapter: 16, verse: 11 },
    { reference: "John 15:11", text: "These things have I spoken unto you, that my joy might remain in you, and that your joy might be full.", book: "John", chapter: 15, verse: 11 },
    { reference: "Philippians 4:4", text: "Rejoice in the Lord alway: and again I say, Rejoice.", book: "Philippians", chapter: 4, verse: 4 },
    { reference: "Psalm 118:24", text: "This is the day which the LORD hath made; we will rejoice and be glad in it.", book: "Psalms", chapter: 118, verse: 24 },
    { reference: "Romans 15:13", text: "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.", book: "Romans", chapter: 15, verse: 13 },
    { reference: "Nehemiah 8:10", text: "For the joy of the LORD is your strength.", book: "Nehemiah", chapter: 8, verse: 10 },
    { reference: "James 1:2-3", text: "My brethren, count it all joy when ye fall into divers temptations; Knowing this, that the trying of your faith worketh patience.", book: "James", chapter: 1, verse: 2 },
    { reference: "Psalm 30:5", text: "For his anger endureth but a moment; in his favour is life: weeping may endure for a night, but joy cometh in the morning.", book: "Psalms", chapter: 30, verse: 5 },
  ],
  anxiety: [
    { reference: "Philippians 4:6-7", text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.", book: "Philippians", chapter: 4, verse: 6 },
    { reference: "Matthew 6:34", text: "Take therefore no thought for the morrow: for the morrow shall take thought for the things of itself. Sufficient unto the day is the evil thereof.", book: "Matthew", chapter: 6, verse: 34 },
    { reference: "1 Peter 5:7", text: "Casting all your care upon him; for he careth for you.", book: "1 Peter", chapter: 5, verse: 7 },
    { reference: "Isaiah 41:10", text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.", book: "Isaiah", chapter: 41, verse: 10 },
    { reference: "Psalm 94:19", text: "In the multitude of my thoughts within me thy comforts delight my soul.", book: "Psalms", chapter: 94, verse: 19 },
    { reference: "Matthew 6:25", text: "Therefore I say unto you, Take no thought for your life, what ye shall eat, or what ye shall drink; nor yet for your body, what ye shall put on. Is not the life more than meat, and the body than raiment?", book: "Matthew", chapter: 6, verse: 25 },
    { reference: "John 14:27", text: "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.", book: "John", chapter: 14, verse: 27 },
    { reference: "Psalm 55:22", text: "Cast thy burden upon the LORD, and he shall sustain thee: he shall never suffer the righteous to be moved.", book: "Psalms", chapter: 55, verse: 22 },
  ],
  anger: [
    { reference: "Ephesians 4:26", text: "Be ye angry, and sin not: let not the sun go down upon your wrath.", book: "Ephesians", chapter: 4, verse: 26 },
    { reference: "Proverbs 15:1", text: "A soft answer turneth away wrath: but grievous words stir up anger.", book: "Proverbs", chapter: 15, verse: 1 },
    { reference: "James 1:19-20", text: "Wherefore, my beloved brethren, let every man be swift to hear, slow to speak, slow to wrath: For the wrath of man worketh not the righteousness of God.", book: "James", chapter: 1, verse: 19 },
    { reference: "Proverbs 29:11", text: "A fool uttereth all his mind: but a wise man keepeth it in till afterwards.", book: "Proverbs", chapter: 29, verse: 11 },
    { reference: "Romans 12:19", text: "Dearly beloved, avenge not yourselves, but rather give place unto wrath: for it is written, Vengeance is mine; I will repay, saith the Lord.", book: "Romans", chapter: 12, verse: 19 },
    { reference: "Colossians 3:8", text: "But now ye also put off all these; anger, wrath, malice, blasphemy, filthy communication out of your mouth.", book: "Colossians", chapter: 3, verse: 8 },
    { reference: "Psalm 37:8", text: "Cease from anger, and forsake wrath: fret not thyself in any wise to do evil.", book: "Psalms", chapter: 37, verse: 8 },
    { reference: "Proverbs 16:32", text: "He that is slow to anger is better than the mighty; and he that ruleth his spirit than he that taketh a city.", book: "Proverbs", chapter: 16, verse: 32 },
  ],
  sadness: [
    { reference: "Psalm 34:18", text: "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.", book: "Psalms", chapter: 34, verse: 18 },
    { reference: "Matthew 5:4", text: "Blessed are they that mourn: for they shall be comforted.", book: "Matthew", chapter: 5, verse: 4 },
    { reference: "Isaiah 53:4", text: "Surely he hath borne our griefs, and carried our sorrows: yet we did esteem him stricken, smitten of God, and afflicted.", book: "Isaiah", chapter: 53, verse: 4 },
    { reference: "Revelation 21:4", text: "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.", book: "Revelation", chapter: 21, verse: 4 },
    { reference: "Psalm 147:3", text: "He healeth the broken in heart, and bindeth up their wounds.", book: "Psalms", chapter: 147, verse: 3 },
    { reference: "John 11:35", text: "Jesus wept.", book: "John", chapter: 11, verse: 35 },
    { reference: "2 Corinthians 1:3-4", text: "Blessed be God, even the Father of our Lord Jesus Christ, the Father of mercies, and the God of all comfort; Who comforteth us in all our tribulation, that we may be able to comfort them which are in any trouble, by the comfort wherewith we ourselves are comforted of God.", book: "2 Corinthians", chapter: 1, verse: 3 },
    { reference: "Psalm 30:5", text: "For his anger endureth but a moment; in his favour is life: weeping may endure for a night, but joy cometh in the morning.", book: "Psalms", chapter: 30, verse: 5 },
  ],
  fear: [
    { reference: "2 Timothy 1:7", text: "For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.", book: "2 Timothy", chapter: 1, verse: 7 },
    { reference: "Isaiah 41:10", text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.", book: "Isaiah", chapter: 41, verse: 10 },
    { reference: "Psalm 23:4", text: "Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.", book: "Psalms", chapter: 23, verse: 4 },
    { reference: "Psalm 27:1", text: "The LORD is my light and my salvation; whom shall I fear? the LORD is the strength of my life; of whom shall I be afraid?", book: "Psalms", chapter: 27, verse: 1 },
    { reference: "Joshua 1:9", text: "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.", book: "Joshua", chapter: 1, verse: 9 },
    { reference: "Psalm 56:3", text: "What time I am afraid, I will trust in thee.", book: "Psalms", chapter: 56, verse: 3 },
    { reference: "Romans 8:38-39", text: "For I am persuaded, that neither death, nor life, nor angels, nor principalities, nor powers, nor things present, nor things to come, Nor height, nor depth, nor any other creature, shall be able to separate us from the love of God, which is in Christ Jesus our Lord.", book: "Romans", chapter: 8, verse: 38 },
    { reference: "1 John 4:18", text: "There is no fear in love; but perfect love casteth out fear: because fear hath torment. He that feareth is not made perfect in love.", book: "1 John", chapter: 4, verse: 18 },
  ],
  peace: [
    { reference: "John 14:27", text: "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.", book: "John", chapter: 14, verse: 27 },
    { reference: "Philippians 4:7", text: "And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.", book: "Philippians", chapter: 4, verse: 7 },
    { reference: "Isaiah 26:3", text: "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee.", book: "Isaiah", chapter: 26, verse: 3 },
    { reference: "Romans 8:6", text: "For to be carnally minded is death; but to be spiritually minded is life and peace.", book: "Romans", chapter: 8, verse: 6 },
    { reference: "Psalm 119:165", text: "Great peace have they which love thy law: and nothing shall offend them.", book: "Psalms", chapter: 119, verse: 165 },
    { reference: "Matthew 11:28-29", text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls.", book: "Matthew", chapter: 11, verse: 28 },
    { reference: "Numbers 6:24-26", text: "The LORD bless thee, and keep thee: The LORD make his face shine upon thee, and be gracious unto thee: The LORD lift up his countenance upon thee, and give thee peace.", book: "Numbers", chapter: 6, verse: 24 },
    { reference: "Colossians 3:15", text: "And let the peace of God rule in your hearts, to the which also ye are called in one body; and be ye thankful.", book: "Colossians", chapter: 3, verse: 15 },
  ],
  gratitude: [
    { reference: "1 Thessalonians 5:18", text: "In every thing give thanks: for this is the will of God in Christ Jesus concerning you.", book: "1 Thessalonians", chapter: 5, verse: 18 },
    { reference: "Psalm 107:1", text: "O give thanks unto the LORD, for he is good: for his mercy endureth for ever.", book: "Psalms", chapter: 107, verse: 1 },
    { reference: "Philippians 4:6", text: "Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.", book: "Philippians", chapter: 4, verse: 6 },
    { reference: "Psalm 100:4", text: "Enter into his gates with thanksgiving, and into his courts with praise: be thankful unto him, and bless his name.", book: "Psalms", chapter: 100, verse: 4 },
    { reference: "Colossians 3:17", text: "And whatsoever ye do in word or deed, do all in the name of the Lord Jesus, giving thanks to God and the Father by him.", book: "Colossians", chapter: 3, verse: 17 },
    { reference: "James 1:17", text: "Every good gift and every perfect gift is from above, and cometh down from the Father of lights, with whom is no variableness, neither shadow of turning.", book: "James", chapter: 1, verse: 17 },
    { reference: "Psalm 136:1", text: "O give thanks unto the LORD; for he is good: for his mercy endureth for ever.", book: "Psalms", chapter: 136, verse: 1 },
    { reference: "Ephesians 5:20", text: "Giving thanks always for all things unto God and the Father in the name of our Lord Jesus Christ.", book: "Ephesians", chapter: 5, verse: 20 },
  ],
  loneliness: [
    { reference: "Deuteronomy 31:6", text: "Be strong and of a good courage, fear not, nor be afraid of them: for the LORD thy God, he it is that doth go with thee; he will not fail thee, nor forsake thee.", book: "Deuteronomy", chapter: 31, verse: 6 },
    { reference: "Psalm 68:6", text: "God setteth the solitary in families: he bringeth out those which are bound with chains: but the rebellious dwell in a dry land.", book: "Psalms", chapter: 68, verse: 6 },
    { reference: "Matthew 28:20", text: "Lo, I am with you alway, even unto the end of the world. Amen.", book: "Matthew", chapter: 28, verse: 20 },
    { reference: "Psalm 139:7-8", text: "Whither shall I go from thy spirit? or whither shall I flee from thy presence? If I ascend up into heaven, thou art there: if I make my bed in hell, behold, thou art there.", book: "Psalms", chapter: 139, verse: 7 },
    { reference: "Isaiah 43:2", text: "When thou passest through the waters, I will be with thee; and through the rivers, they shall not overflow thee: when thou walkest through the fire, thou shalt not be burned; neither shall the flame kindle upon thee.", book: "Isaiah", chapter: 43, verse: 2 },
    { reference: "Hebrews 13:5", text: "Let your conversation be without covetousness; and be content with such things as ye have: for he hath said, I will never leave thee, nor forsake thee.", book: "Hebrews", chapter: 13, verse: 5 },
    { reference: "John 16:32", text: "Behold, the hour cometh, yea, is now come, that ye shall be scattered, every man to his own, and shall leave me alone: and yet I am not alone, because the Father is with me.", book: "John", chapter: 16, verse: 32 },
    { reference: "Psalm 23:1", text: "The LORD is my shepherd; I shall not want.", book: "Psalms", chapter: 23, verse: 1 },
  ],
  hope: [
    { reference: "Jeremiah 29:11", text: "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.", book: "Jeremiah", chapter: 29, verse: 11 },
    { reference: "Romans 15:13", text: "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.", book: "Romans", chapter: 15, verse: 13 },
    { reference: "Romans 8:28", text: "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.", book: "Romans", chapter: 8, verse: 28 },
    { reference: "Psalm 31:24", text: "Be of good courage, and he shall strengthen your heart, all ye that hope in the LORD.", book: "Psalms", chapter: 31, verse: 24 },
    { reference: "Lamentations 3:22-23", text: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.", book: "Lamentations", chapter: 3, verse: 22 },
    { reference: "Hebrews 11:1", text: "Now faith is the substance of things hoped for, the evidence of things not seen.", book: "Hebrews", chapter: 11, verse: 1 },
    { reference: "Isaiah 40:31", text: "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.", book: "Isaiah", chapter: 40, verse: 31 },
    { reference: "Psalm 71:14", text: "But I will hope continually, and will yet praise thee more and more.", book: "Psalms", chapter: 71, verse: 14 },
  ],
  stress: [
    { reference: "Matthew 11:28-30", text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me; for I am meek and lowly in heart: and ye shall find rest unto your souls. For my yoke is easy, and my burden is light.", book: "Matthew", chapter: 11, verse: 28 },
    { reference: "Psalm 46:10", text: "Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.", book: "Psalms", chapter: 46, verse: 10 },
    { reference: "1 Peter 5:7", text: "Casting all your care upon him; for he careth for you.", book: "1 Peter", chapter: 5, verse: 7 },
    { reference: "Philippians 4:13", text: "I can do all things through Christ which strengtheneth me.", book: "Philippians", chapter: 4, verse: 13 },
    { reference: "Psalm 55:22", text: "Cast thy burden upon the LORD, and he shall sustain thee: he shall never suffer the righteous to be moved.", book: "Psalms", chapter: 55, verse: 22 },
    { reference: "Isaiah 40:28-29", text: "Hast thou not known? hast thou not heard, that the everlasting God, the LORD, the Creator of the ends of the earth, fainteth not, neither is weary? there is no searching of his understanding. He giveth power to the faint; and to them that have no might he increaseth strength.", book: "Isaiah", chapter: 40, verse: 28 },
    { reference: "John 16:33", text: "These things I have spoken unto you, that in me ye might have peace. In the world ye shall have tribulation: but be of good cheer; I have overcome the world.", book: "John", chapter: 16, verse: 33 },
    { reference: "2 Corinthians 4:17", text: "For our light affliction, which is but for a moment, worketh for us a far more exceeding and eternal weight of glory.", book: "2 Corinthians", chapter: 4, verse: 17 },
  ],
};

router.post("/verses/multi", async (req, res): Promise<void> => {
  const parsed = GetVersesByMultipleEmotionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const emotions = parsed.data.emotions.map((e) => e.toLowerCase());
  const allVerses: Array<{ reference: string; text: string; book: string; chapter: number; verse: number; emotion: string | null }> = [];

  for (const emotion of emotions) {
    const verses = VERSES_BY_EMOTION[emotion] ?? [];
    const shuffled = verses.sort(() => Math.random() - 0.5).slice(0, 3);
    for (const v of shuffled) {
      allVerses.push({ ...v, emotion });
    }
  }

  res.json({ emotions, verses: allVerses });
});

router.get("/verses/:emotion", async (req, res): Promise<void> => {
  const params = GetVersesByEmotionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const emotion = params.data.emotion.toLowerCase();
  const verses = VERSES_BY_EMOTION[emotion];

  if (!verses) {
    res.status(404).json({ error: `No verses found for emotion: ${emotion}` });
    return;
  }

  res.json({ emotion, verses });
});

export default router;
