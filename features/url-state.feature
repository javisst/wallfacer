Feature: Compressed URL state and history
  As a player
  I want to copy and share a URL containing the complete game
  So that another player can restore the same state without a backend

  Scenario: A copied URL restores positions, walls, turn, and current player
    Given a valid game with Blue at row 6 column 7 and Red at row 0 column 7
    And there is a Blue wall at row 7 column 7
    And there is a Red wall at row 8 column 8
    And Red is the current player
    And the turn count is 2
    When the current URL is copied
    And the copied URL is opened in a new page
    Then Blue should be at row 6 column 7
    And Red should be at row 0 column 7
    And there should be a Blue wall at row 7 column 7
    And there should be a Red wall at row 8 column 8
    And Red should be the current player
    And the turn count should be 2

  Scenario: The URL is updated after an action
    Given the random starting player is Blue
    When a new game is started
    And Blue moves north
    Then the current URL should contain the updated state
    When the current URL is reloaded
    Then Blue should be at row 14 column 7
    And Red should be the current player
    And the turn count should be 1

  Scenario: The action history is preserved in order
    Given the random starting player is Blue
    When a new game is started
    And Blue moves north
    And Red clicks row 7 column 7 to build a wall
    Then the action history should contain Blue moving north
    And the action history should contain Red building a wall at row 7 column 7
    And replaying the action history should produce the current state

  Scenario: Loading a URL does not reroll the starting player
    Given the random starting player is Red
    When a new game is started
    And the current URL is copied
    And the copied URL is opened in a new page
    Then Red should be the current player
    And the turn count should be 0

  Scenario: The URL state uses a compressed encoding
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When the current URL is copied
    Then the URL should contain a compressed state parameter

  Scenario: The copy button copies the shareable URL
    Given a valid game with Blue at row 15 column 7 and Red at row 0 column 7
    And there are no walls
    And Blue is the current player
    When the copy URL button is clicked
    Then the clipboard should contain the current shareable URL

  Scenario: Malformed state is rejected safely
    When a URL with malformed game state is opened
    Then an invalid-state error should be shown
    And no game action should be accepted
