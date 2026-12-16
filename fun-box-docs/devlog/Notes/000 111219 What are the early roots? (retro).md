[[001 071025 What was the justification for the tool? (retro)]]

>This was one of the first attempts to create a completely self-investigated cs code puzzle solution. Having no engineering or cs degree, but coming from a whole family of engineers and having already gained about 10 years of experience in manufacturing and design problem-solving, spending time on something like this has been very healing, helping me channel my brain capacity into something both "engineerily imho beautiful" and potentially helpful for yet-to-be-discovered objectives.
  No prior leetcode experience, zero refactoring, pure discovery of the love to the functions. 

Two main ideas behind the proposed downward approach were to separate function declarations from function usage and to work backwards from the function's objective.

```code
  0 FOREWORD

  1 LIBRARY   
      1.1 CONSTANTS
      1.2 UNIT FUNCTIONS   
          1.2.1 assert (for local testing)     
          1.2.2 allRoutesIndexesExtractor 
          1.2.3 headAndTailIndex   
          1.2.4 zipper  
          1.2.5 allRoutesHeadsAndTails 
          1.2.6 allRoutesBodyParts   
          1.2.7 comparator         
          1.2.8 allRoutesFromVariationsScope             
          1.2.9 numSplitter  
          1.2.10 isAscending 
          1.2.11 onlyAscendingFiltered 
          1.2.12 zeroPrefixAdder 
          1.2.13 strokeToCellsSeparator 
          1.2.14 allRoutesAddressess 
          1.2.15 nowhereToHide 
          1.2.16 allRoutes 
          1.2.17 allRoutesLengths 
          1.2.18 allRoutesLengthsIndexed 
          1.2.19 allDistances 
          1.2.20 allRoutesDetails   
          1.2.21 TargetRouteDetails 
  2 BUILDING
      2.1 MODULE FUNCTIONS     
          2.1.1 optimalRouteFinder 
```

```code

## About the structure of the program.

The code consists of content, a library, and a modular function.
The library contains constants and primitive functions.
Each primitive function is accompanied by a test.
Function declarations are separated from their calls as much as possible.

Within the library, functions can see one another, although they are very rarely connected.

The modular function uses functions from the library.
- Calls within it proceed in a chain from bottom to top.
- Since the test is located at the bottom, it is easier to understand what value is required, and thanks to the example annotations, it is clear how the value changes as it passes through the functions.

The module itself is a complex consisting of a wrapper and an object that stores a stack of functions.

The wrapper accepts the necessary data, calls the last function in the stack from the object, and returns the value of the call.
The object stores pairs consisting of a key indicating the value of the function, and the function itself, together with the inputs it needs in the given context.
Starting with the bottom function, which requires the results of the functions above it, the remaining functions are called in a chain, thereby passing the input data through a series of transformations.

## Problem statement.

John and Mary want to visit several cities A, B, C... Mary lists the distances between these cities on a piece of paper:

`ls = [50, 55, 57, 58, 60]`.

But the problem is that John is tired of driving, and he told Mary that he would travel no more than `t = 174` kilometers, and that they would visit a maximum of 3 cities.

Which distances, and consequently which cities, should they choose so that the sum of the distances is as large as possible?

For example, they have lists of three cities with the distances between them:

`[50,55,57], [50,55,58], [50,55,60], [50,57,58], [50,57,60], [50,58,60], [55,57,58], [55,57,60], [55,58,60], [57,58,60]`.

The sums of the distances between these cities are:

`162, 163, 165, 165, 167, 168, 170, 172, 173, 175`.

Since John is categorically against travelling more than 174 kilometers, the distance we need is 173 kilometers, which means the correct answer will be `[55, 58, 60]`.

The `chooseBestSum` function accepts three parameters:

- `t` — the maximum distance.
- `k` — the number of cities to visit.
- `ls` — an array of distances between cities.

The function returns the maximum distance, if one exists; otherwise, `null`.
1. Input: `(163, 3, [50, 55, 56, 57, 58])`
Output: `163 ([[50,55,58],163])`.
2. Input: `(163, 3, [50])`
Output: `null`.
3. Input: `(230, 3, [91, 74, 73, 85, 73, 81, 87])`
Output: `228 ([[74,73,81],228])`.

## Explanation of the solution.

Since I couldn't find a single understandable solution to a similar combinatorics problem, I put together my own.

1. First, let's find all possible combinations of routes within the given set of cities.
In such a combination, each position can contain only a specific set of values.
For example, for a set of cities = `[c1,c2,c3,c4,c5]`, in combinations of three, the set of combinations of valid value ranges (ОДЗ) looks like this:
`[[c1,c2,c3],[c2,c3,c4],[c3,c4,c5]]`.
In this way, I hope it is clear which cities can occupy which positions and which positions they definitely cannot occupy.

2. Now, in order to find all combinations one by one, we need to find the entire set of addresses through which they can be retrieved.
The total number of addresses is equal to the length of the combination raised to the power of the size of the valid value range (ОДЗ) for each position.
That is, in this case: `3 * (3 * 3)`.

3. We need to somehow create an address counter with three positions, corresponding to the number of elements in the combination.
Let it look like `000`.
Each digit in a position can take values from 0 up to the length of the valid value range, that is, from 1 to 3 (in other words, from 0 to 2).
To obtain the counter values (`000, 001, 002, 010, 011...`), we need to convert the total number of addresses (27) into a suitable numeral system, in this case, one with base 3.

4. Now we filter the addresses, keeping only those with strictly increasing values of their elements, in order to eliminate duplicate combinations.

5. Using the resulting set of addresses, we retrieve all possible combinations of routes.

6. We calculate the length of each route.

7. We collect the route details and its length into a single array.

8. Based on the specified route length, we return the optimal combination of cities together with the route length.
   
```

```code

//  1 LIBRARY -------------------------------------------------------------------

//  1.1 CONSTANTS ---------------------------------------------------------------
    
        const SCOPE = [50,45,55,46,56,33,57,58,34,21];
        const ROUTELENGTH = 4;    
      
//  1.2 UNIT FUNCTIONS ----------------------------------------------------------


//  1.2.1 assert (for local testing) --------------------------------------------

    const assert = (_statement,_function,_positiveOutcome) => {
        return(
                JSON.stringify(_function) === JSON.stringify(_positiveOutcome) 
                ? console.log(`YES! ${_statement}, ooph!`) 
                : console.log(`NOPE! ${_statement} works WRONG!!!`)
        );
    };
        
//  1.2.2 allRoutesIndexesExtractor ---------------------------------------------

    const allRoutesIndexesExtractor = _array => _array.map((e,i) => i); 
    assert( "Indices are extracted", 
             allRoutesIndexesExtractor([34,2,5,6]),
             [0,1,2,3]
    );
    
//  1.2.3 headAndTailIndex ------------------------------------------------------

    const allRoutesHeadsAndTailsIndexes = (_SCOPEindexExtracted,_ROUTELENGTH) => {
        const heads = _SCOPEindexExtracted.slice(0,_ROUTELENGTH);
        const tails = _SCOPEindexExtracted.slice(
            _SCOPEindexExtracted.length-_ROUTELENGTH,
            _SCOPEindexExtracted.length);
        return [heads,tails] 
    };
    assert( "Heads and Tails are extracted and presented", 
             allRoutesHeadsAndTailsIndexes([0,1,2,3,4,5,6,7,8,9],4),
             [[0,1,2,3],[6,7,8,9]]
    );

//  1.2.4 zipper ----------------------------------------------------------------

    const zipper = (_arrayOne,_arrayTwo) => _arrayOne.map((e,i) => [e].concat(_arrayTwo[i]));
    assert( "Two arrays are zipped", 
             zipper([0,2],[3,4]),
             [[0,3],[2,4]]
    );   

//  1.2.5 allRoutesHeadsAndTails ------------------------------------------------

    const allRoutesHeadsAndTails = (_headsTails,_zipper) => zipper(_headsTails[0],_headsTails[1]);
    assert( "Body parts are extracted and presented", 
             allRoutesHeadsAndTails([[0,1],[6,7]],zipper),
             [[0,6],[1,7]]
    );

//  1.2.6 allRoutesBodyParts --------------------------------------------------- 

    const allRoutesBodyParts = (_allRoutesHeadsAndTails,_SCOPE) => {
       return (_allRoutesHeadsAndTails.map((_,i) => 
            _SCOPE.slice(_allRoutesHeadsAndTails[i][0],_allRoutesHeadsAndTails[i][1]+1)));
    };
    assert( "Slice gives the flash", 
             allRoutesBodyParts([[0,3],[1,4],[2,5]],[50,45,55,46,66,87]),
             [[50,45,55,46],
              [45,55,46,66],
              [55,46,66,87]]
    );

//  1.2.7 comparator -----------------------------------------------------------

    const comparator = (_a,_b) => JSON.stringify(_a)== JSON.stringify(_b);
    assert( "Two given arrays are equal",
             comparator([[0,0],[0,1]],[[0,0],[0,1]]),
             true
    );        

//  1.2.8 allRoutesFromVariationsScope -----------------------------------------
     
    const allRoutesFromVariationsScope = (_scope, _numSys) => {
        return Array(_scope).fill(1).map((e,i) => i.toString(_numSys-1));
    };
    assert( "Ten to six digit system transformation works", 
             allRoutesFromVariationsScope(10,7),
             ["0","1","2","3","4","5","10","11","12","13"]                    
    );
            
//  1.2.9 numSplitter ----------------------------------------------------------

    const splitNum = _num => _num.toString().split("").map(n => +n);
    assert( "Number is splitted", 
             splitNum(123),
             [1,2,3]                    
    );

//  1.2.10 isAscending ---------------------------------------------------------

    const isAscending = _num => {
        const splittedNum = splitNum(_num);
        const sortedSplittedNum = splittedNum.map(e => e).sort((a,b) => (a-b));
        return ( 
            JSON.stringify(splittedNum) == 
            JSON.stringify(sortedSplittedNum)
        );
    };   
    assert( "Alarm, this number is not ascending", 
             isAscending(132),
             false                    
    );

//  1.2.11 onlyAscendingFiltered -----------------------------------------------

    const filterOnlyAscending = _array => {
        return _array.filter(e => isAscending(e,splitNum)!==false);
    };
    assert( "Leaves only what is equal or ascending", 
             filterOnlyAscending([123,231,321,331,133]),
             [123,133]                    
    );

//  1.2.12 zeroPrefixAdder -----------------------------------------------------

    const addZeroPrefix = (_num,_needLength) => {           
        const howMuch = _needLength - _num.toString().length;
        const companion =  Array(howMuch).fill(0).join("").toString();
        return companion.concat(_num.toString());
    };
    assert( "Zero companion adds itself successfully", 
             addZeroPrefix(32,4),
             "0032"                    
    );

//  1.2.13 strokeToCellsSeparator ----------------------------------------------
        
    const separateStrokeToCells = _number => _number.split("").map(n => [+n]);
    assert( "Now number becomes adress", 
             separateStrokeToCells("0032"),
             [[0],[0],[3],[2]]                    
    );

//  1.2.14 allRoutesAddressess -------------------------------------------------
        
    const allRoutesAddressess = (_nestedArray) => {
        return  _nestedArray.map(e => e[0]);          
    };
    assert( "It can be not that nested",
             allRoutesAddressess([[0],[0],[0]]),
             [0,0,0]
    );

//  1.2.15 nowhereToHide -------------------------------------------------------

    const nowhereToHide = (_address, _wordsPool) => {
        return _wordsPool.map((e,i) => _wordsPool[i][_address[i]]);
    };
    assert( "Nowhere to hide!", 
             nowhereToHide( [0,0,0], [[1,2,3],[4,5,6],[7,8,9]]),
             [1,4,7]                    
    );

//  1.2.16 allRoutes -----------------------------------------------------------

    const allRoutes = (_addressBook, _wordsPool) => {
        return _addressBook.map((e,i) => nowhereToHide(_addressBook[i],_wordsPool));
    };
    assert( "Nowhere to hide for many addressess!", 
             allRoutes(
                [[0,0,0],[0,0,1],[0,1,1],[1,1,1]],
                [[1,2,3],[4,5,6],[7,8,9]]
             ),
             [[1,4,7],[1,4,8],[1,5,8],[2,5,8]]                    
    );
        
//  1.2.17 allRoutesLengths ----------------------------------------------------
    const allRoutesLengths = _array => _array.map((x,i) => x.reduce((sum,cur)=>(sum+cur),0) );
    assert( "Array of sums is counted", 
             allRoutesLengths([[50,55,57],[50,55,58],[50,55,60]]),
             [162,163,165]                    
    );

//  1.2.18 allRoutesLengthsIndexed ---------------------------------------------
    const allRoutesLengthsIndexed = _array => _array.map((x,i) => [ i, x.reduce((sum,cur)=>(sum+cur),0) ] );
    assert( "Array of sums is counted and indexed", 
             allRoutesLengthsIndexed([[50,55,57],[50,55,58],[50,55,60]]),
             [[0,162],[1,163],[2,165]]                    
    );

//  1.2.19 allDistances --------------------------------------------------------

    const allDistances = _array => _array.map(x => x.reduce((sum,cur)=>(sum+cur),0) );
    assert( "All distances now known from routes", 
             allDistances([[50,55,57],[50,55,58],[50,55,60]]),
             [162,163,165]                    
    );

//  1.2.20 allRoutesDetails ----------------------------------------------------

    const allRoutesDetails = (_allRoutes,_allDistances) => {
        return zipper(_allRoutes,_allDistances);     };
    assert( "Here you can see both whole distance and part distances", 
             allRoutesDetails(
                [[50,55,57],[50,55,58],[50,55,60]],
                [162,163,165]
             ),
             [[[50,55,57],162],
              [[50,55,58],163],
              [[50,55,60],165]]                  
    );

//  1.2.21 TargetRouteDetails ---------------------------------------------------
        
    const TargetRouteDetails = (_field,_target) => {
        return _field.filter(x => x[1]===_target && x[1]<=_target)[0];
    };
    assert( "It returns the array with a target sum of elements", 
             TargetRouteDetails(
                [[[50,55,57],162],
                 [[50,55,58],163],
                 [[50,55,60],165]],
                 163
             ),
             [[50,55,58],163]                    
    ); 


//  2 BUILDING -----------------------------------------------------------------  

//  2.1 MODULE FUNCTIONS -------------------------------------------------------
          
//  2.1.1 optimalRouteFinder ---------------------------------------------------

    const findOptimalRoute = (_TargetRouteLength,_NumOfCities,_allRoutesDistances) => {
        const $ = {
            //
            // [50, 55, 57, 58, 60] 
            // => [0, 1, 2, 3, 4] 
            allRoutesIndexesExtractor: () => 
                allRoutesIndexesExtractor( _allRoutesDistances ),

            // ( [0, 1, 2, 3, 4], 3 ) 
            // => [[0,1,2],[2,3,4]]
            allRoutesHeadsAndTailsIndexes: () => 
                allRoutesHeadsAndTailsIndexes( $.allRoutesIndexesExtractor(), _NumOfCities ),

            // ( [[0,1,2],[2,3,4]], zipper ) 
            // => [[0,2],[1,3],[2,4]]
            allRoutesHeadsAndTails: () => 
                allRoutesHeadsAndTails( $.allRoutesHeadsAndTailsIndexes(), zipper ),

            // ( [[0,2],[1,3],[2,4]], [50,55,57,58,60] ) 
            // => [[50,55,57],[55,57,58],[57,58,60]]
            allRoutesBodyParts: () => 
                allRoutesBodyParts( $.allRoutesHeadsAndTails(), _allRoutesDistances ),

            // (3,3) 
            // => 27
            allRoutesVariationsScope: () =>  
                Math.pow( $.allRoutesBodyParts()[1].length, $.allRoutesBodyParts().length ),

            // 27,4 
            // => ["0","1","2","10","11","12","20","21","22","100","101","102","110","111", 
            //    "112","120","121","122","200","201","202","210","211","212","220","221","222"]
            allRoutesFromVariationsScope: () => 
                allRoutesFromVariationsScope( $.allRoutesVariationsScope(), $.allRoutesBodyParts()[1].length + 1 ),

            //  ["0","1","2","10","11","12","20","21","22","100","101","102","110","111", 
            //   "112","120","121","122","200","201","202","210","211","212","220","221","222"]
            //  => ["0","1","2","11","12","22","111","112","122","222"]
            filterOnlyAscending : () => 
                filterOnlyAscending( $.allRoutesFromVariationsScope() ),

            // ["0","1","2","11","12","22","111","112","122","222"] 
            // => ["000","001","002","011","012","022","111","112","122","222"]
            addZeroPrefix: () => 
                $.filterOnlyAscending().map( n => addZeroPrefix( n, $.allRoutesBodyParts().length) ),

            // ["000","001","002","011","012","022","111","112","122","222"] 
            // => [[[0],[0],[0]],[[0],[0],[1]],[[0],[0],[2]],[[0],[1],[1]],
            //     [[0],[1],[2]],[[0],[2],[2]],[[1],[1],[1]],[[1],[1],[2]],
            //     [[1],[2],[2]],[[2],[2],[2]]]
            separateStrokeToCells: () => 
                $.addZeroPrefix().map( n => separateStrokeToCells(n) ),

            // [[[0],[0],[0]],[[0],[0],[1]],[[0],[0],[2]],[[0],[1],[1]],
            //  [[0],[1],[2]],[[0],[2],[2]],[[1],[1],[1]],[[1],[1],[2]],
            //  [[1],[2],[2]],[[2],[2],[2]]
            // => [[0,0,0],[0,0,1],[0,0,2],[0,1,1],[0,1,2],[0,2,2],[1,1,1],[1,1,2],[1,2,2],[2,2,2]]
            allRoutesAddressess: () => 
                $.separateStrokeToCells().map( x => (allRoutesAddressess(x) )), 

            // ([[0,0,0],[0,0,1],[0,0,2],[0,1,1],[0,1,2],[0,2,2],[1,1,1],[1,1,2],[1,2,2],[2,2,2]],
            //  [[50,55,57],[55,57,58],[57,58,60]]) 
            // => [[50,55,57],[50,55,58],[50,55,60],
            //     [50,57,58],[50,57,60],[50,58,60],
            //     [55,57,58],[55,57,60],[55,58,60],[57,58,60]]
            allRoutes: () => 
                allRoutes( $.allRoutesAddressess(), $.allRoutesBodyParts() ),
   
            // [[50,55,57],[50,55,58],[50,55,60],
            //  [50,57,58],[50,57,60],[50,58,60],
            //  [55,57,58],[55,57,60],[55,58,60],[57,58,60]],
            // => [162,163,165,165,167,168,170,172,173,175],
            allDistances: () => 
                allDistances($.allRoutes()),        

            // ([[50,55,57],[50,55,58],[50,55,60],
            //   [50,57,58],[50,57,60],[50,58,60],
            //   [55,57,58],[55,57,60],[55,58,60],[57,58,60]],
            //  [162,163,165,165,167,168,170,172,173,175]),
            // => [[[50,55,57],162], [[50,55,58],163], [[50,55,60],165],
            //     [[50,57,58],165], [[50,57,60],167], [[50,58,60],168],
            //     [[55,57,58],170], [[55,57,60],172], [[55,58,60],173],
            //     [[57,58,60],175]]
            allRoutesDetails: () => 
                allRoutesDetails($.allRoutes(),$.allDistances()),            
            
            // ([[[50,55,57],162], [[50,55,58],163], [[50,55,60],165],
            //   [[50,57,58],165], [[50,57,60],167], [[50,58,60],168],
            //   [[55,57,58],170], [[55,57,60],172], [[55,58,60],173],
            //   [[57,58,60],175]]),
            //   163
            // => [[50,55,58],163] 
            TargetRouteDetails: () => 
                TargetRouteDetails($.allRoutesDetails(),_TargetRouteLength)
        };          
        return $.TargetRouteDetails();            
    }; 
    assert(
        "Extracts all triples from given scope",
        findOptimalRoute(163, 3, [50, 55, 57, 58, 60]),
        [[50,55,58],163]
    );
    assert(
        "Extracts all triples from given scope",
        findOptimalRoute(228, 3, [91, 74, 73, 85, 73, 81, 87]),
        [[74,73,81],228] 
    );
    assert(
        "Extracts all triples from given scope",
        findOptimalRoute(173, 3, [50, 55, 57, 58, 60]),
        [[55, 58, 60],173] 
    );

// -----------------------------------------------------------------------------

```